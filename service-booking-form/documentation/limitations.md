# Limitations

1. **Simulation only**: No real backend database, email confirmation sender, or payment gateway is connected. Bookings persist locally in the browser's `localStorage` only.
2. **Client-side validation is not a replacement for server checks**: Although strict sanitization and SQL-injection pattern filtering run in the browser, production systems must always re-validate inputs on the server and use parameterized database queries.
3. **Single-user slot state**: Selecting and confirming a slot in demo mode does not lock that slot across other users or browsers.
4. **Supplied dataset note**: Because no original `practice-data.csv` attachment was included in this environment, the repository ships with a synthetic starter dataset using the exact required schema. Swap in your official file before final grading if a different dataset was distributed separately.
5. **Standalone `fetch()` constraint**: When opening the standalone `service-booking-form/index.html`, serve it over HTTP (`python3 -m http.server`) rather than `file://` so browsers permit loading CSV files.
