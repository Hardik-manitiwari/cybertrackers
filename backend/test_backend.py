import tempfile
import unittest
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch

import app
from fastapi.testclient import TestClient


class BackendTest(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.previous_db_path = app.DB_PATH
        app.DB_PATH = Path(self.temp_dir.name) / "test.db"
        app.initialize_database()

    def tearDown(self) -> None:
        app.DB_PATH = self.previous_db_path
        self.temp_dir.cleanup()

    def test_classifies_english_and_hindi_terms(self) -> None:
        self.assertEqual(app.classify("Potholes Bihar near school")[0], "roads")
        self.assertEqual(app.classify("बिहार सड़क मरम्मत")[0], "roads")

    def test_extracts_requested_action_department_and_location(self) -> None:
        report = app.ReportInput(
            text="Please repair the road near Patna and notify @PatnaMunicipalCorp.",
        )
        analysis = app.extract_analysis(report)
        self.assertEqual(analysis["category"], "roads")
        self.assertEqual(analysis["requested_action"], "repair")
        self.assertEqual(analysis["department"], "Municipal Corporation (Sanitation)")
        self.assertEqual(analysis["location"], "Patna")
        self.assertGreater(analysis["confidence"], 0.72)

    def test_low_confidence_classification_is_flagged_for_review(self) -> None:
        analysis = app.extract_analysis(app.ReportInput(text="Please help us."))
        self.assertLess(analysis["confidence"], 0.72)
        self.assertEqual(analysis["review_status"], "pending")

    def test_import_is_idempotent_for_source_ids(self) -> None:
        report = app.ReportInput(text="Potholes Bihar", source="X", source_id="post-42")
        first_id, first_inserted = app.store_report(report)
        second_id, second_inserted = app.store_report(report)
        self.assertTrue(first_inserted)
        self.assertFalse(second_inserted)
        self.assertEqual(first_id, second_id)

    def test_human_review_persists_corrections_and_audit_entry(self) -> None:
        with TestClient(app.app) as client:
            created = client.post(
                "/api/reports",
                json={"text": "Please repair the road near Patna", "source_id": "review-1"},
            )
            self.assertEqual(created.status_code, 201)
            report_id = created.json()["item"]["id"]
            reviewed = client.patch(
                f"/api/reports/{report_id}/classification",
                json={
                    "category": "roads",
                    "requested_action": "repair",
                    "department": "PWD",
                    "location": "Patna",
                },
            )
            self.assertEqual(reviewed.status_code, 200)
            self.assertEqual(reviewed.json()["reviewStatus"], "reviewed")
            self.assertEqual(reviewed.json()["classificationConfidence"], 1.0)
            self.assertEqual(
                client.get("/api/reports?review_status=reviewed").json()["total"], 1
            )
            self.assertEqual(client.get("/api/audit").json()[0]["action"], "Classification Reviewed")

    def test_report_can_be_imported_from_ui_api_and_duplicate_is_not_added(self) -> None:
        with TestClient(app.app) as client:
            payload = {
                "text": "Please repair the road near Patna",
                "source": "Manual entry",
                "location": "Patna",
            }
            first = client.post("/api/reports", json=payload)
            duplicate = client.post("/api/reports", json=payload)
            self.assertEqual(first.status_code, 201)
            self.assertTrue(first.json()["created"])
            self.assertFalse(duplicate.json()["created"])
            self.assertEqual(first.json()["item"]["category"], "roads")
            self.assertEqual(client.get("/api/reports").json()["total"], 1)

    def test_dataset_file_import_adds_reports_and_counts_duplicates_and_skips(self) -> None:
        dataset = (
            "text,source_id,source\n"
            "Please repair the road near Patna,file-1,X\n"
            "Please repair the road near Patna,file-1,X\n"
            ",file-2,X\n"
        )
        with TestClient(app.app) as client:
            response = client.post(
                "/api/reports/import",
                files={"file": ("reports.csv", dataset.encode(), "text/csv")},
            )
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json(), {"imported": 1, "duplicates": 1, "skipped": 1})
            self.assertEqual(client.get("/api/reports").json()["total"], 1)

    def test_dataset_file_import_supports_json_and_jsonl_variants(self) -> None:
        datasets = (
            ("reports.json", b'[{"text":"water supply issue","source_id":"json-1"}]'),
            ("reports.jsonl", b'{"text":"water supply issue","source_id":"jsonl-1"}\n'),
            ("reports.ndjson", b'{"text":"water supply issue","source_id":"ndjson-1"}\n'),
        )
        with TestClient(app.app) as client:
            for filename, contents in datasets:
                response = client.post(
                    "/api/reports/import",
                    files={"file": (filename, contents, "application/octet-stream")},
                )
                self.assertEqual(response.status_code, 200, response.text)
                self.assertEqual(response.json()["imported"], 1)
            self.assertEqual(client.get("/api/reports").json()["total"], len(datasets))

    def test_browser_submitted_gemini_analysis_is_validated_and_saved(self) -> None:
        first_id, _ = app.store_report(app.ReportInput(text="Road is broken near Patna", source_id="direct-1"))
        second_id, _ = app.store_report(app.ReportInput(text="Road damage near Patna", source_id="direct-2"))
        analysis = {
            "offset": 0,
            "reports": [
                {
                    "id": first_id, "sentiment": "negative", "sentiment_score": -0.8,
                    "sentiment_reason": "Reports an unresolved road defect.", "severity": 0.9, "urgency": 0.8,
                },
                {
                    "id": second_id, "sentiment": "mixed", "sentiment_score": -0.2,
                    "sentiment_reason": "Describes damage without a requested action.", "severity": 0.5, "urgency": 0.4,
                },
            ],
            "duplicate_groups": [
                {"report_ids": [first_id, second_id], "reason": "Both describe road damage in Patna."}
            ],
        }
        with TestClient(app.app) as client:
            response = client.post("/api/analytics/results", json=analysis)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json()["analyzed"], 2)
            self.assertEqual(response.json()["model"], "Gemini (browser)")
            first = client.get(f"/api/reports/{first_id}").json()
            self.assertEqual(first["sentiment"], "negative")
            self.assertEqual(first["sentimentMethod"], "gemini")
            self.assertEqual(first["priorityScore"], app.calculate_priority(0.9, 0.8, 2))

    def test_demo_api_exposes_query_dataset_and_stateless_analysis(self) -> None:
        with TestClient(app.app) as client:
            terms = client.get("/api/search-terms").json()
            self.assertTrue(any(group["key"] == "roads" for group in terms))
            analysis = client.post(
                "/api/analyze",
                json={"text": "Please repair this road near Patna."},
            )
            self.assertEqual(analysis.status_code, 200)
            self.assertEqual(analysis.json()["category"], "roads")
            self.assertEqual(analysis.json()["location"], "Patna")
            self.assertEqual(analysis.json()["method"], "transparent_keyword_rules")
            self.assertEqual(client.get("/api/reports").json()["total"], 0)

    def test_ai_analysis_persists_sentiment_duplicates_and_priority(self) -> None:
        first_id, _ = app.store_report(app.ReportInput(text="Road is broken near Patna", source_id="ai-1"))
        second_id, _ = app.store_report(app.ReportInput(text="Road damage near Patna", source_id="ai-2"))
        mocked_result = {
            "reports": [
                {
                    "id": first_id, "sentiment": "negative", "sentiment_score": -0.8,
                    "sentiment_reason": "Reports an unresolved road defect.", "severity": 0.9, "urgency": 0.8,
                },
                {
                    "id": second_id, "sentiment": "mixed", "sentiment_score": -0.2,
                    "sentiment_reason": "Describes damage without a requested action.", "severity": 0.5, "urgency": 0.4,
                },
            ],
            "duplicate_groups": [{"report_ids": [first_id, second_id], "reason": "Both describe road damage in Patna."}],
        }
        with patch.object(app, "analyze_report_batch", return_value=mocked_result):
            with TestClient(app.app) as client:
                response = client.post("/api/analytics/analyze?category=roads&status=received")
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json()["analyzed"], 2)
                self.assertEqual(response.json()["total"], 2)
                first = client.get(f"/api/reports/{first_id}").json()
                self.assertEqual(first["sentiment"], "negative")
                self.assertEqual(first["sentimentMethod"], "gemini")
                self.assertEqual(first["priorityScore"], app.calculate_priority(0.9, 0.8, 2))
                self.assertTrue(first["duplicateGroup"])
                summary = client.get("/api/analytics/summary").json()
                self.assertEqual(summary["analyzedReports"], 2)
                self.assertEqual(summary["sentiment"]["negative"], 1)
                self.assertEqual(summary["duplicateGroups"][0]["count"], 2)
                self.assertEqual(client.get("/api/summary").json()["bySentiment"]["negative"], 1)

    def test_weekly_trends_are_calculated_from_report_dates(self) -> None:
        recent = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
        previous = (datetime.now(timezone.utc) - timedelta(days=10)).isoformat()
        for index in range(3):
            app.store_report(
                app.ReportInput(text=f"Road pothole report {index}", source_id=f"recent-{index}", created_at=recent)
            )
        app.store_report(
            app.ReportInput(text="Road repair reported earlier", source_id="previous", created_at=previous)
        )
        trend = next(item for item in app.analytics_summary()["trends"] if item["category"] == "roads")
        self.assertEqual(trend["last7Days"], 3)
        self.assertEqual(trend["previous7Days"], 1)
        self.assertTrue(trend["anomaly"])

    def test_media_upload_persists_only_analysis(self) -> None:
        report_id, _ = app.store_report(app.ReportInput(text="Road damage", source_id="media-1"))
        image = b"\x89PNG\r\n\x1a\n" + b"mock-image-content"
        expected = {
            "description": "A large pothole is visible.",
            "supports_civic_issue": True,
            "observations": ["Road surface is broken."],
        }
        with patch.object(app, "gemini_generate", return_value=expected):
            with TestClient(app.app) as client:
                response = client.post(
                    f"/api/reports/{report_id}/media-analysis",
                    files={"media": ("road.png", image, "image/png")},
                )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["mediaAnalysis"]["description"], expected["description"])
        with app.connect() as db:
            row = db.execute("SELECT media_analysis FROM reports WHERE id = ?", (report_id,)).fetchone()
        self.assertIsNotNone(row["media_analysis"])

    def test_gemini_configuration_error_is_explicit(self) -> None:
        app.store_report(app.ReportInput(text="Road damage", source_id="missing-key"))
        with patch.object(app, "GEMINI_API_KEY", ""):
            with TestClient(app.app) as client:
                response = client.post("/api/analytics/analyze")
        self.assertEqual(response.status_code, 503)
        self.assertIn("GEMINI_API_KEY", response.json()["detail"])

    def test_existing_database_gets_ai_and_media_columns(self) -> None:
        legacy_db = Path(self.temp_dir.name) / "legacy.db"
        app.DB_PATH = legacy_db
        connection = sqlite3.connect(legacy_db)
        try:
            connection.execute(
                """
                CREATE TABLE reports (
                    id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL UNIQUE, source_id TEXT,
                    source TEXT NOT NULL, author TEXT, text TEXT NOT NULL, created_at TEXT,
                    location TEXT, department TEXT, media_url TEXT, category TEXT NOT NULL,
                    matched_terms TEXT NOT NULL, sentiment TEXT NOT NULL, status TEXT NOT NULL,
                    raw_record TEXT NOT NULL, imported_at TEXT NOT NULL, updated_at TEXT NOT NULL
                )
                """
            )
            connection.execute(
                """
                INSERT INTO reports VALUES (
                    'legacy-1', 'legacy-fingerprint', 'legacy-1', 'Dataset', NULL,
                    'Pothole near Patna', NULL, NULL, NULL, NULL, 'general', '[]',
                    'negative', 'received', '{}', '2025-01-01', '2025-01-01'
                )
                """
            )
            connection.commit()
        finally:
            connection.close()
        app.initialize_database()
        with app.connect() as db:
            columns = {row["name"] for row in db.execute("PRAGMA table_info(reports)")}
            row = db.execute("SELECT category, ai_sentiment, media_analysis FROM reports WHERE id = 'legacy-1'").fetchone()
        self.assertTrue({"ai_sentiment", "priority_score", "duplicate_group", "media_analysis"} <= columns)
        self.assertEqual(row["category"], "roads")
        self.assertIsNone(row["ai_sentiment"])
        self.assertIsNone(row["media_analysis"])


if __name__ == "__main__":
    unittest.main()