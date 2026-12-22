# Validation Rules

| Field | Required | Validation Rule | Error Message Guidance |
| :--- | :---: | :--- | :--- |
| Full name | Yes | 2–80 characters; letters, spaces, apostrophes, periods, hyphens; no HTML/SQLi patterns | Explains character range and tells user to remove numbers, tags, or disallowed syntax |
| Email address | Yes | Practical RFC-style `local@domain.tld`, no double dots, max 120 chars; no HTML/SQLi patterns | Shows example format (`amina.tariq@example.com`) |
| Phone number | Yes | Optional leading `+`, digits, spaces, hyphens, parentheses; 7–15 digits total | Reports exact current digit count and prompts adding missing country/area digits |
| Service selection | Yes | Must match an existing `service_id` in the active CSV dataset | Directs user to select a service from the dropdown to populate price and duration |
| Booking slot | Yes | Must match a slot for the selected service and must not be marked unavailable/booked | Explains that the slot is booked and instructs selecting an open slot or service |

## Recovery Behavior

- Submitting with invalid fields prevents submission, displays field-level alerts (`role="alert"`), sets `aria-invalid="true"`, and moves keyboard focus to the first invalid control.
- As soon as a user edits a field with an active error, validation re-runs immediately and updates or clears the error message.
