# Current Project Gaps

This document compares the current CivicBihar prototype and API with the goals in
[`project.md`](./project.md). The organisation-provided `hashtags.txt` is the
project's official bilingual search-query dataset. A guided demo now uses the
query groups and stateless backend rule analysis with explicitly labelled sample
posts; the separate exploration mode retains the wider prototype. Live
collection and model-validated analytics remain unimplemented.

## Current gaps

1. **Real map and geospatial data**
   - The Leaflet base map uses OpenStreetMap, but ward hotspot markers and metrics
     currently come from static mock data in `frontend/src/data/mockData.ts`.
   - The backend stores locations as text; it does not geocode records or expose
     geographic coordinates and hotspot summaries.
   - The alternate schematic map is a visual mockup, not a geographic map.

2. **Social-media ingestion**
   - `hashtags.txt` supplies the organisation-provided English and Hindi search
     phrases/hashtags, grouped by civic-service topic. The backend already uses
     these terms as keyword hints for topic classification.
   - The guided demo can display the query groups, but does not execute platform
     searches or claim that posts were collected.
   - No connector currently executes searches with these terms or collects
     public posts, comments, or media from X, Facebook, Instagram, YouTube, or
     other supported forums.
   - The query dataset is a valid project input, but it is not itself a set of
     collected social posts or evidence that live monitoring is running.

3. **Grievance classification and information extraction — partially addressed**
   - The backend now extracts topic, likely requested action, known department,
     and a location from a small English/Hindi phrase list and Patna/Bihar
     gazetteer. Source-provided department and location fields take precedence.
   - It exposes a heuristic rule-confidence score, matched terms, and
     suggested/pending review state. Users can edit the fields, mark a record
     reviewed, and retain the correction in the audit log.
   - This is transparent rule-based extraction, not a trained NLP model. It has
     limited vocabulary and place coverage, does not resolve arbitrary named
     entities, and its confidence is not statistically calibrated. Dataset-
     specific evaluation, model-based multilingual extraction, and richer
     requested-action recognition remain to be done.

4. **Sentiment analysis — partially addressed**
   - Keyword sentiment remains the fallback. Users can explicitly send up to 50
     imported reports per batch to Google Gemini for contextual sentiment,
     signed sentiment scores, and short reasons; results are stored per report.
   - The result depends on Gemini availability and is not calibrated against a
     labelled bilingual evaluation set. Do not treat it as a verified measure
     of citizen satisfaction.

5. **Photo and video analysis — basic capability added**
   - A user can explicitly upload a JPEG, PNG, WebP, MP4, WebM, or MOV file
     (maximum 14 MB) for Gemini to describe visible civic-infrastructure
     evidence. The uploaded bytes are not saved by the backend; the analysis
     text is saved with the report.
   - Media is sent to Google. The prototype does not fetch existing `media_url`
     values or automatically analyze social-platform attachments. Visual
     findings are suggestions, not proof of a reported issue.

6. **Duplicate detection and complaint clustering — partially addressed**
   - Importing is idempotent for matching source IDs and exact fallback
     fingerprints.
   - An opt-in Gemini batch analysis groups reports that appear to describe the
     same incident and stores a reason. Groups are limited to each batch of 50;
     this is not image, geospatial, temporal, or social-graph matching. Review
     suggestions before merging or acting on them.

7. **Priority, trend, and anomaly analysis — basic capability added**
   - Gemini estimates severity and urgency; the API computes a 0–100 priority
     from severity (55%), urgency (30%), and repeated reports (15%). Social
     recurrence saturates at five reports; engagement is not included because
     the importer does not currently model it. Estimates are not calibrated.
   - Trends compare imported report counts in the most recent seven days with
     the previous seven days. A spike is flagged at 3+ recent reports and at
     least 1.5 times the prior count. This is not a forecast or seasonally
     adjusted anomaly model; records without parseable dates are excluded.
   - Existing legacy dashboard charts and maps still contain illustrative mock
     values and must not be presented as analysis of the imported dataset.
   - Several existing dashboard KPIs and visualizations still use illustrative
     mock values.

8. **End-to-end persistent workflow**
   - The imported dataset reports screen reads reports and saves status changes
     through the API.
   - Other dashboard screens still use mock data and in-memory updates, rather
     than the same persistent API workflow.

## Suggested hackathon priorities

1. Treat `hashtags.txt` as the official query dataset: preserve its topic groups,
   display/search with those terms where an authorized platform API is available,
   and report when a query could not be run.
2. Import collected post results (when available) and document their fields and
   limitations. Geocode records when reliable location information is available, then serve
   real map points and hotspot summaries from the API.
3. Evaluate and extend the current rule-based extraction against the real
   dataset; consider a multilingual NLP model if the data justifies it. Keep
   evidence and confidence visible, and uncertain results reviewable.
4. Connect the issue queue and dashboard metrics to the backend, and persist
   status and audit changes consistently.
5. Add platform ingestion only if the dataset and available permissions support
   it; evaluate Gemini on representative
   bilingual examples before relying on its outputs.

## Important limitations to communicate

- Search-term matches are hints, not verified grievances or AI classifications.
- Map overlays and dashboard metrics based on mock data must be clearly labelled
  as demo data.
- Do not imply live platform monitoring or automated image/video analysis until
  those integrations actually exist and are authorized.
