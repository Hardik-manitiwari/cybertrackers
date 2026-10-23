from __future__ import annotations

import argparse
import csv
import io
import json
import sys
from pathlib import Path
from typing import Any, Iterable, TextIO

from app import ReportInput, initialize_database, store_report


FIELD_ALIASES = {
    "text": ("text", "content", "post", "message", "body", "description", "tweet"),
    "source_id": ("source_id", "post_id", "id", "tweet_id", "url"),
    "source": ("source", "platform", "network"),
    "author": ("author", "username", "user", "account", "handle"),
    "created_at": ("created_at", "timestamp", "date", "published_at", "time"),
    "location": ("location", "place", "locality", "ward", "district", "address"),
    "department": ("department", "agency", "government_department"),
    "media_url": ("media_url", "image_url", "photo_url", "video_url"),
}


def first_value(record: dict[str, Any], names: tuple[str, ...]) -> str | None:
    normalized = {str(key).strip().casefold(): value for key, value in record.items()}
    for name in names:
        value = normalized.get(name)
        if value is not None and str(value).strip():
            return str(value).strip()
    return None


def to_report(record: dict[str, Any], index: int) -> ReportInput | None:
    text = first_value(record, FIELD_ALIASES["text"])
    if not text:
        return None
    values: dict[str, Any] = {"text": text}
    for field, aliases in FIELD_ALIASES.items():
        if field != "text":
            value = first_value(record, aliases)
            if value is not None:
                values[field] = value
    if not values.get("source_id"):
        values["source_id"] = None
    if not values.get("source"):
        values["source"] = "Dataset"
    try:
        return ReportInput.model_validate(values)
    except Exception as exc:
        raise ValueError(f"Invalid row {index}: {exc}") from exc


def load_records(path: Path) -> Iterable[dict[str, Any]]:
    suffix = path.suffix.casefold()
    encoding = "utf-8-sig" if suffix == ".csv" else "utf-8"
    with path.open("r", encoding=encoding, newline="" if suffix == ".csv" else None) as handle:
        yield from parse_records(handle, suffix)


def parse_records(handle: TextIO, suffix: str) -> Iterable[dict[str, Any]]:
    if suffix == ".csv":
        yield from csv.DictReader(handle)
    elif suffix in (".jsonl", ".ndjson"):
        for line_number, line in enumerate(handle, 1):
            if line.strip():
                record = json.loads(line)
                if not isinstance(record, dict):
                    raise ValueError(f"JSONL line {line_number} must contain an object")
                yield record
    elif suffix == ".json":
        data = json.load(handle)
        if isinstance(data, dict):
            data = next((data[key] for key in ("records", "data", "items", "posts") if isinstance(data.get(key), list)), None)
        if not isinstance(data, list) or not all(isinstance(row, dict) for row in data):
            raise ValueError("JSON must contain an array of objects, or an object with records/data/items/posts")
        yield from data
    else:
        raise ValueError("Supported formats: CSV, JSON, JSONL, NDJSON")


def load_records_from_bytes(filename: str, contents: bytes) -> Iterable[dict[str, Any]]:
    suffix = Path(filename).suffix.casefold()
    text = contents.decode("utf-8-sig")
    yield from parse_records(io.StringIO(text, newline=""), suffix)


def main() -> int:
    parser = argparse.ArgumentParser(description="Import civic reports into the CivicBihar SQLite database.")
    parser.add_argument("file", type=Path, help="CSV, JSON, or JSONL dataset")
    args = parser.parse_args()
    if not args.file.is_file():
        parser.error(f"file does not exist: {args.file}")

    imported = skipped = duplicates = 0
    try:
        initialize_database()
        for index, record in enumerate(load_records(args.file), 1):
            report = to_report(record, index)
            if report is None:
                skipped += 1
                continue
            _, inserted = store_report(report, raw_record=record)
            if inserted:
                imported += 1
            else:
                duplicates += 1
    except (OSError, UnicodeError, json.JSONDecodeError, csv.Error, ValueError) as exc:
        print(f"Import failed: {exc}", file=sys.stderr)
        return 1
    print(f"Import complete: {imported} added, {duplicates} duplicates, {skipped} rows without text.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
