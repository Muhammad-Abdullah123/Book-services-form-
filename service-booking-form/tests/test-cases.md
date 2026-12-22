# Test Cases

| ID | Scenario | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| TC-01 | Normal valid booking | Form accepts valid inputs and shows demonstration confirmation with reference ID | PASS |
| TC-02 | Missing required fields | Submission blocked; actionable alerts appear for all 5 fields | PASS |
| TC-03 | Invalid email address | Rejected with example format guidance (`name@example.com`) | PASS |
| TC-04 | Invalid phone number | Rejected with current digit count and 7–15 digit requirement | PASS |
| TC-05 | Unavailable slot selection | `Booked (Unavailable)` slot rejected before submission | PASS |
| TC-06 | XSS payload injection | `<script>alert(1)</script>` flagged, blocked, and escaped cleanly | PASS |
| TC-07 | SQL injection syntax | `Eve' OR '1'='1; --` rejected while `Clara O'Connor` remains valid | PASS |
| TC-08 | Mobile responsiveness | Layout reflows cleanly at 390×844 with zero horizontal overflow | PASS |
