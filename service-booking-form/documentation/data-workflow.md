# Data Workflow

1. **Original input (`data/original/practice-data.csv`)**
   - Stored untouched as the authoritative baseline.
   - Required schema: `service_id,name,duration_min,price,available_slot`.
2. **Working copy (`data/working/services-working.csv`)**
   - Separate working file loaded by the booking application.
   - Preserves all five required fields without renaming columns or silently substituting missing values.
3. **Missing-value policy**
   - Blank or non-numeric `duration_min` or `price` values stay `null` internally and display as "Not specified" with an explicit warning in the data inspector.
4. **Synthetic test dataset (`data/synthetic/sample-booking-data.csv`)**
   - Used exclusively for QA scenarios covering valid bookings, empty submissions, malformed contacts, unavailable slots, XSS payloads, and SQL injection patterns.
5. **Custom CSV upload**
   - Users can load any compliant CSV locally in the Services view; cells are parsed safely, control characters stripped, and script/query patterns sanitized with warnings.
