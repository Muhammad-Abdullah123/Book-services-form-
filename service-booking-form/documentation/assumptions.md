# Assumptions

1. **Practice CSV baseline**: No external `practice-data.csv` file was attached in the workspace environment. A structured synthetic baseline was placed at `data/original/practice-data.csv` preserving all five required columns (`service_id`, `name`, `duration_min`, `price`, `available_slot`). Replacing this file or importing a real CSV in the Services tab works without code changes.
2. **Currency and time formatting**: Prices are treated as USD numeric values formatted to two decimal places; slot timestamps use ISO-style `YYYY-MM-DD HH:MM` labels in local display format.
3. **Unavailable slot representation**: Any `available_slot` containing keywords such as `unavailable`, `booked`, `full`, `closed`, `none`, or `n/a` is treated as unavailable and rejected on submit.
4. **Legitimate punctuation in names**: Apostrophes and hyphens inside names (e.g., `O'Connor`, `Al-Mansoor`) are accepted while SQL boolean expressions and markup tags are rejected.
5. **Demonstration scope**: Confirmed bookings are saved only in browser `localStorage` and never transmitted to a payment processor or external server.
