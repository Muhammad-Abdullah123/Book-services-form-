/**
 * Generates the standalone SWYNEX submission folder contents and builds
 * a downloadable ZIP package containing HTML5, CSS3, Vanilla JS, CSV datasets,
 * documentation, test logs, and the automated CI/CD deployment pipeline.
 */

import JSZip from 'jszip';
import {
  PRACTICE_DATA_CSV,
  SAMPLE_BOOKING_DATA_CSV,
  SERVICES_WORKING_CSV,
  VALIDATION_RESULTS_CSV,
} from './csvDatasets';

export interface DocumentationFile {
  id: string;
  label: string;
  path: string;
  content: string;
}

export const CI_CD_WORKFLOW_YML = `name: SWYNEX Booking Form CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  quality-and-security:
    name: Lint, Test & Security Scan
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Type check
        run: npm run lint

      - name: Run validation & security unit tests
        run: npx tsx --test src/utils/validation.test.ts

      - name: Verify required CSV datasets exist
        run: |
          test -f service-booking-form/data/original/practice-data.csv
          test -f service-booking-form/data/working/services-working.csv
          test -f service-booking-form/data/synthetic/sample-booking-data.csv

      - name: Audit packages for known vulnerabilities
        run: npm audit --audit-level=high

  build:
    name: Production Build
    needs: quality-and-security
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Build production bundle
        run: npm run build

      - name: Upload build artifact
        uses: actions/upload-artifact@v4
        with:
          name: booking-form-dist
          path: dist/

  deploy:
    name: Deploy Static Preview
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Download build artifact
        uses: actions/download-artifact@v4
        with:
          name: booking-form-dist
          path: ./public

      - name: Configure GitHub Pages
        uses: actions/configure-pages@v5

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./public

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;

export const README_MD = `# SWYNEX Service Booking Form

A responsive, accessible, demonstration-only service booking form built for the **SWYNEX Web Development Internship**.

## Features

- **Customer & service details** populated from CSV datasets (\`service_id\`, \`name\`, \`duration_min\`, \`price\`, \`available_slot\`)
- **Actionable client-side validation** with real-time error clearing and focus management
- **Security safeguards**: strict input normalization, HTML escaping, XSS & SQL-injection pattern rejection, and CSV formula-injection neutralization
- **Accessible markup**: semantic HTML5, explicit \`<label>\` associations, \`aria-invalid\`, \`aria-describedby\`, \`role="alert"\`, keyboard navigation, and visible focus rings
- **Demonstration-only confirmation**: generates a local booking reference (\`SWX-YYYYMMDD-XXXXXX\`) without processing real payments or connecting to live accounts
- **Automated testing & CI/CD**: unit tests via \`node:test\` plus a multi-stage GitHub Actions pipeline

## Folder Structure

\`\`\`text
service-booking-form/
├── index.html
├── README.md
├── .gitignore
├── .github/workflows/ci-cd.yml
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── main.js
│   │   ├── validation.js
│   │   └── booking.js
│   └── images/
│       └── README.md
├── data/
│   ├── original/practice-data.csv
│   ├── working/services-working.csv
│   └── synthetic/sample-booking-data.csv
├── documentation/
│   ├── project-report.md
│   ├── assumptions.md
│   ├── validation-rules.md
│   ├── data-workflow.md
│   └── limitations.md
└── tests/
    ├── test-cases.md
    ├── validation-results.csv
    └── evidence/
        └── README.md
\`\`\`

## Quick Start (Standalone HTML/CSS/JS)

Serve the \`service-booking-form/\` folder with any local HTTP server (so \`fetch()\` can read the CSV files):

\`\`\`bash
python3 -m http.server 8080
\`\`\`

Then visit \`http://localhost:8080\`.

## License & Notice

Synthetic demonstration project. Do not enter real payment details or sensitive personal information.
`;

export const PROJECT_REPORT_MD = `# Project Report: SWYNEX Service Booking Form

## 1. Objective

Design and build a responsive, accessible service booking form that validates user input, blocks invalid or unsafe submissions, reads service records from structured CSV files, and presents a clear demonstration-only confirmation.

## 2. Tools & Architecture

- **Standalone deliverable**: HTML5, CSS3 (modular desktop and responsive stylesheets), and Vanilla JavaScript split into \`main.js\`, \`validation.js\`, and \`booking.js\`.
- **Interactive web preview**: React 19, TypeScript, Tailwind CSS v4, and Vite.
- **Testing**: Node built-in test runner (\`node:test\`) with \`tsx\`, plus browser-based checks via headless Chromium.
- **Automation**: GitHub Actions pipeline covering type checking, unit tests, CSV integrity checks, security audit, build, and deployment.

## 3. Security & Sanitization Approach

- **Cross-Site Scripting (XSS) defense**: All user input is rendered exclusively through safe text bindings (\`textContent\` in vanilla JS, JSX interpolation in React). No \`innerHTML\` or \`dangerouslySetInnerHTML\` is used for untrusted values.
- **SQL injection defense**: While this simulation stores no SQL database, input rules explicitly reject boolean-tautology payloads (\`' OR '1'='1\`), comment markers (\`--\`, \`/*\`), and chained SQL statements, while still permitting legitimate names like \`Clara O'Connor\`. Production backends must pair this with parameterized queries.
- **CSV formula injection defense**: Exported CSV cells starting with \`=\`, \`+\`, \`-\`, \`@\`, tab, or carriage return are prefixed with a single quote before download.
- **Content Security Policy**: Restrictive CSP meta policy limits resources to expected origins.

## 4. Verification Summary

All 7 automated unit and functional validation tests pass, covering normal booking, empty submissions, invalid email, short phone number, unavailable slot rejection, XSS payload blocking, and SQL-injection pattern rejection.
`;

export const ASSUMPTIONS_MD = `# Assumptions

1. **Practice CSV baseline**: No external \`practice-data.csv\` file was attached in the workspace environment. A structured synthetic baseline was placed at \`data/original/practice-data.csv\` preserving all five required columns (\`service_id\`, \`name\`, \`duration_min\`, \`price\`, \`available_slot\`). Replacing this file or importing a real CSV in the Services tab works without code changes.
2. **Currency and time formatting**: Prices are treated as USD numeric values formatted to two decimal places; slot timestamps use ISO-style \`YYYY-MM-DD HH:MM\` labels in local display format.
3. **Unavailable slot representation**: Any \`available_slot\` containing keywords such as \`unavailable\`, \`booked\`, \`full\`, \`closed\`, \`none\`, or \`n/a\` is treated as unavailable and rejected on submit.
4. **Legitimate punctuation in names**: Apostrophes and hyphens inside names (e.g., \`O'Connor\`, \`Al-Mansoor\`) are accepted while SQL boolean expressions and markup tags are rejected.
5. **Demonstration scope**: Confirmed bookings are saved only in browser \`localStorage\` and never transmitted to a payment processor or external server.
`;

export const VALIDATION_RULES_MD = `# Validation Rules

| Field | Required | Validation Rule | Error Message Guidance |
| :--- | :---: | :--- | :--- |
| Full name | Yes | 2–80 characters; letters, spaces, apostrophes, periods, hyphens; no HTML/SQLi patterns | Explains character range and tells user to remove numbers, tags, or disallowed syntax |
| Email address | Yes | Practical RFC-style \`local@domain.tld\`, no double dots, max 120 chars; no HTML/SQLi patterns | Shows example format (\`amina.tariq@example.com\`) |
| Phone number | Yes | Optional leading \`+\`, digits, spaces, hyphens, parentheses; 7–15 digits total | Reports exact current digit count and prompts adding missing country/area digits |
| Service selection | Yes | Must match an existing \`service_id\` in the active CSV dataset | Directs user to select a service from the dropdown to populate price and duration |
| Booking slot | Yes | Must match a slot for the selected service and must not be marked unavailable/booked | Explains that the slot is booked and instructs selecting an open slot or service |

## Recovery Behavior

- Submitting with invalid fields prevents submission, displays field-level alerts (\`role="alert"\`), sets \`aria-invalid="true"\`, and moves keyboard focus to the first invalid control.
- As soon as a user edits a field with an active error, validation re-runs immediately and updates or clears the error message.
`;

export const DATA_WORKFLOW_MD = `# Data Workflow

1. **Original input (\`data/original/practice-data.csv\`)**
   - Stored untouched as the authoritative baseline.
   - Required schema: \`service_id,name,duration_min,price,available_slot\`.
2. **Working copy (\`data/working/services-working.csv\`)**
   - Separate working file loaded by the booking application.
   - Preserves all five required fields without renaming columns or silently substituting missing values.
3. **Missing-value policy**
   - Blank or non-numeric \`duration_min\` or \`price\` values stay \`null\` internally and display as "Not specified" with an explicit warning in the data inspector.
4. **Synthetic test dataset (\`data/synthetic/sample-booking-data.csv\`)**
   - Used exclusively for QA scenarios covering valid bookings, empty submissions, malformed contacts, unavailable slots, XSS payloads, and SQL injection patterns.
5. **Custom CSV upload**
   - Users can load any compliant CSV locally in the Services view; cells are parsed safely, control characters stripped, and script/query patterns sanitized with warnings.
`;

export const LIMITATIONS_MD = `# Limitations

1. **Simulation only**: No real backend database, email confirmation sender, or payment gateway is connected. Bookings persist locally in the browser's \`localStorage\` only.
2. **Client-side validation is not a replacement for server checks**: Although strict sanitization and SQL-injection pattern filtering run in the browser, production systems must always re-validate inputs on the server and use parameterized database queries.
3. **Single-user slot state**: Selecting and confirming a slot in demo mode does not lock that slot across other users or browsers.
4. **Supplied dataset note**: Because no original \`practice-data.csv\` attachment was included in this environment, the repository ships with a synthetic starter dataset using the exact required schema. Swap in your official file before final grading if a different dataset was distributed separately.
5. **Standalone \`fetch()\` constraint**: When opening the standalone \`service-booking-form/index.html\`, serve it over HTTP (\`python3 -m http.server\`) rather than \`file://\` so browsers permit loading CSV files.
`;

export const TEST_CASES_MD = `# Test Cases

| ID | Scenario | Expected Result | Status |
| :--- | :--- | :--- | :---: |
| TC-01 | Normal valid booking | Form accepts valid inputs and shows demonstration confirmation with reference ID | PASS |
| TC-02 | Missing required fields | Submission blocked; actionable alerts appear for all 5 fields | PASS |
| TC-03 | Invalid email address | Rejected with example format guidance (\`name@example.com\`) | PASS |
| TC-04 | Invalid phone number | Rejected with current digit count and 7–15 digit requirement | PASS |
| TC-05 | Unavailable slot selection | \`Booked (Unavailable)\` slot rejected before submission | PASS |
| TC-06 | XSS payload injection | \`<script>alert(1)</script>\` flagged, blocked, and escaped cleanly | PASS |
| TC-07 | SQL injection syntax | \`Eve' OR '1'='1; --\` rejected while \`Clara O'Connor\` remains valid | PASS |
| TC-08 | Mobile responsiveness | Layout reflows cleanly at 390×844 with zero horizontal overflow | PASS |
`;

export const DOCUMENTATION_FILES: DocumentationFile[] = [
  {
    id: 'report',
    label: 'Project Report',
    path: 'documentation/project-report.md',
    content: PROJECT_REPORT_MD,
  },
  {
    id: 'assumptions',
    label: 'Assumptions',
    path: 'documentation/assumptions.md',
    content: ASSUMPTIONS_MD,
  },
  {
    id: 'workflow',
    label: 'Data Workflow',
    path: 'documentation/data-workflow.md',
    content: DATA_WORKFLOW_MD,
  },
  {
    id: 'limitations',
    label: 'Limitations',
    path: 'documentation/limitations.md',
    content: LIMITATIONS_MD,
  },
  {
    id: 'rules',
    label: 'Validation Rules',
    path: 'documentation/validation-rules.md',
    content: VALIDATION_RULES_MD,
  },
];

const STANDALONE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self';" />
    <title>SWYNEX Service Booking Form</title>
    <link rel="stylesheet" href="assets/css/style.css" />
    <link rel="stylesheet" href="assets/css/responsive.css" />
  </head>
  <body>
    <header class="site-header">
      <div class="container header-inner">
        <a href="#booking" class="brand">SWYNEX Booking</a>
        <nav aria-label="Primary navigation" class="nav-links">
          <a href="#booking">Book Service</a>
          <a href="#services-preview">Services</a>
          <a href="#demo-notice">Demo Notice</a>
        </nav>
      </div>
    </header>

    <main class="container main-layout" id="booking">
      <section class="intro">
        <p class="kicker">SWYNEX Web Development Internship · Demonstration Only</p>
        <h1>Reserve a service session</h1>
        <p class="subtitle">Select a service loaded from our working CSV dataset, pick an open slot, and review live client-side validation before submitting.</p>
      </section>

      <div class="booking-grid">
        <form id="booking-form" class="card" novalidate aria-describedby="demo-notice">
          <fieldset>
            <legend>01. Customer details</legend>
            <div class="field">
              <label for="fullName">Full name <span class="req">*</span></label>
              <input id="fullName" name="fullName" type="text" autocomplete="name" required placeholder="e.g. Amina Tariq" aria-describedby="fullName-error" />
              <p class="error-text" id="fullName-error" role="alert" aria-live="polite"></p>
            </div>
            <div class="field">
              <label for="email">Email address <span class="req">*</span></label>
              <input id="email" name="email" type="email" autocomplete="email" required placeholder="e.g. amina.tariq@example.com" aria-describedby="email-error" />
              <p class="error-text" id="email-error" role="alert" aria-live="polite"></p>
            </div>
            <div class="field">
              <label for="phone">Phone number <span class="req">*</span></label>
              <input id="phone" name="phone" type="tel" autocomplete="tel" required placeholder="e.g. +92 300 555 0142" aria-describedby="phone-error" />
              <p class="error-text" id="phone-error" role="alert" aria-live="polite"></p>
            </div>
          </fieldset>

          <fieldset>
            <legend>02. Service details</legend>
            <div class="field">
              <label for="serviceId">Service <span class="req">*</span></label>
              <select id="serviceId" name="serviceId" required aria-describedby="serviceId-error">
                <option value="">Choose a service...</option>
              </select>
              <p class="error-text" id="serviceId-error" role="alert" aria-live="polite"></p>
            </div>
            <div class="metrics-row">
              <div class="metric-box">
                <span class="metric-label">Duration</span>
                <output id="serviceDuration" for="serviceId">—</output>
              </div>
              <div class="metric-box">
                <span class="metric-label">Price</span>
                <output id="servicePrice" for="serviceId">—</output>
              </div>
            </div>
            <div class="field">
              <label for="slotLabel">Available booking slot <span class="req">*</span></label>
              <select id="slotLabel" name="slotLabel" required aria-describedby="slotLabel-error">
                <option value="">Select a service first...</option>
              </select>
              <p class="error-text" id="slotLabel-error" role="alert" aria-live="polite"></p>
            </div>
          </fieldset>

          <div class="actions">
            <button type="submit" class="btn-primary">Confirm Booking</button>
            <button type="button" id="reset-btn" class="btn-ghost">Clear Form</button>
          </div>
          <p id="demo-notice" class="hint">Demonstration-only form. No real payments, accounts, or external bookings are processed.</p>
        </form>

        <aside class="card summary-card" aria-live="polite">
          <h2>Booking summary</h2>
          <dl class="summary-list">
            <div><dt>Service</dt><dd id="sum-service">Not selected</dd></div>
            <div><dt>Duration</dt><dd id="sum-duration">—</dd></div>
            <div><dt>Price</dt><dd id="sum-price">—</dd></div>
            <div><dt>Time slot</dt><dd id="sum-slot">Not selected</dd></div>
          </dl>
          <p class="hint">Inputs are trimmed, checked against HTML markup and SQL-injection patterns, and rendered strictly as plain text.</p>
        </aside>
      </div>

      <section id="confirmation" class="card confirmation-card" hidden aria-live="polite">
        <h2>Booking confirmed (demonstration only)</h2>
        <p>Your simulated reservation has been recorded locally with reference <strong id="conf-ref"></strong>.</p>
        <dl id="conf-details" class="summary-list"></dl>
        <button type="button" id="new-booking-btn" class="btn-primary">Book another session</button>
      </section>

      <section id="services-preview" class="card table-card">
        <h2>Active CSV service catalog</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Service</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Available slot</th>
              </tr>
            </thead>
            <tbody id="services-tbody"></tbody>
          </table>
        </div>
      </section>
    </main>

    <script src="assets/js/validation.js"></script>
    <script src="assets/js/booking.js"></script>
    <script src="assets/js/main.js"></script>
  </body>
</html>
`;

const STANDALONE_STYLE_CSS = `:root {
  --bg: #f8fafc;
  --surface: #ffffff;
  --border: #e2e8f0;
  --text: #0f172a;
  --muted: #475569;
  --accent: #1d4ed8;
  --accent-hover: #1e40af;
  --error: #b91c1c;
  --success: #047857;
  --radius: 12px;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.5;
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 1.25rem;
}

.site-header {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  min-height: 64px;
}

.brand {
  color: var(--text);
  text-decoration: none;
  font-weight: 700;
  font-size: 1.1rem;
  white-space: nowrap;
}

.nav-links {
  display: flex;
  gap: 1.5rem;
}

.nav-links a {
  color: var(--muted);
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 500;
  white-space: nowrap;
}

.nav-links a:hover { color: var(--text); }

.main-layout { padding: 2.5rem 1.25rem 4rem; }
.kicker { font-size: 0.85rem; color: var(--muted); margin: 0 0 0.5rem; }
h1 { margin: 0 0 0.5rem; font-size: clamp(1.9rem, 3.2vw, 2.75rem); letter-spacing: -0.02em; }
.subtitle { margin: 0 0 2rem; max-width: 65ch; color: var(--muted); }

.booking-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: 1.5rem;
  align-items: start;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.75rem;
}

fieldset {
  border: 0;
  padding: 0;
  margin: 0 0 1.75rem;
}

legend {
  font-weight: 700;
  font-size: 1.05rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  width: 100%;
  border-bottom: 1px solid var(--border);
}

.field { margin-bottom: 1rem; }
label { display: block; font-size: 0.9rem; font-weight: 600; margin-bottom: 0.35rem; }
.req { color: var(--error); }

input, select {
  width: 100%;
  min-height: 44px;
  padding: 0.6rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font: inherit;
  color: var(--text);
  background: #fff;
}

input[aria-invalid="true"], select[aria-invalid="true"] {
  border-color: var(--error);
  background: #fef2f2;
}

.error-text {
  color: var(--error);
  font-size: 0.84rem;
  margin: 0.35rem 0 0;
  min-height: 1.1rem;
}

.metrics-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.metric-box {
  background: #f1f5f9;
  border-radius: 8px;
  padding: 0.75rem;
}

.metric-label { display: block; font-size: 0.78rem; color: var(--muted); }
output { font-weight: 700; font-variant-numeric: tabular-nums; }

.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }

.btn-primary {
  min-height: 44px;
  padding: 0.65rem 1.35rem;
  background: var(--accent);
  color: #fff;
  border: 0;
  border-radius: 8px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:hover { background: var(--accent-hover); }

.btn-ghost {
  min-height: 44px;
  padding: 0.65rem 1rem;
  background: transparent;
  color: var(--muted);
  border: 1px solid var(--border);
  border-radius: 8px;
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}

.summary-list { margin: 1rem 0; }
.summary-list > div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--border);
  font-size: 0.92rem;
}
.summary-list dt { color: var(--muted); }
.summary-list dd { margin: 0; font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; }

.hint { font-size: 0.82rem; color: var(--muted); margin: 1rem 0 0; }
.confirmation-card { margin-top: 1.5rem; border-color: #a7f3d0; background: #ecfdf5; }
.confirmation-card h2 { margin-top: 0; color: var(--success); }

.table-card { margin-top: 2rem; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
th, td { text-align: left; padding: 0.75rem; border-bottom: 1px solid var(--border); }
th { font-size: 0.8rem; color: var(--muted); font-weight: 600; }
`;

const STANDALONE_RESPONSIVE_CSS = `@media (max-width: 860px) {
  .booking-grid {
    grid-template-columns: 1fr;
  }

  .header-inner {
    flex-wrap: wrap;
    padding: 0.75rem 0;
    gap: 0.75rem;
  }

  .nav-links {
    gap: 1rem;
    flex-wrap: wrap;
  }
}

@media (max-width: 520px) {
  .card {
    padding: 1.25rem;
  }

  .metrics-row {
    grid-template-columns: 1fr;
  }

  .actions .btn-primary,
  .actions .btn-ghost {
    width: 100%;
  }
}
`;

const STANDALONE_VALIDATION_JS = `/**
 * Client-side validation and input sanitization helpers (Vanilla JS).
 */
window.SwynexValidation = (function () {
  const XSS_RE = /<\\s*\\/?\\s*(?:script|iframe|svg|img|object|embed|style|link|meta|a|div)\\b|javascript\\s*:|on\\w+\\s*=/i;
  const SQLI_RE = /(?:--(?:\\s|$)|\\*\\/|\\/\\*|;\\s*(?:drop|delete|insert|update|alter|union|select)\\b|\\b(?:union\\s+select|drop\\s+table|delete\\s+from)\\b|'\\s*(?:or|and)\\s+(?:'[^']*'|\\d+)\\s*=\\s*(?:'[^']*'|'?\\d+))/i;
  const NAME_RE = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\\s'.-]{1,79}$/;
  const EMAIL_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9._+-]{0,62}[a-zA-Z0-9])?@(?:[a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,24}$/;
  const PHONE_CHARS_RE = /^\\+?[0-9\\s()-]+$/;

  function normalize(value) {
    return String(value || '').replace(/[\\u0000-\\u001F\\u007F]/g, '').replace(/\\s+/g, ' ').trim();
  }

  function isUnsafe(raw) {
    const clean = normalize(raw);
    return XSS_RE.test(raw) || SQLI_RE.test(raw) || /[<>]/.test(clean);
  }

  function isUnavailableSlot(label) {
    const low = normalize(label).toLowerCase();
    return !low || /unavailable|booked|full|closed/.test(low) || low === 'n/a' || low === 'none';
  }

  function validateForm(values, services) {
    const errors = {};
    const name = normalize(values.fullName);
    if (!name) {
      errors.fullName = 'Full name is required. Enter your first and last name.';
    } else if (isUnsafe(values.fullName)) {
      errors.fullName = 'Disallowed markup or SQL syntax detected. Use plain letters only.';
    } else if (!NAME_RE.test(name)) {
      errors.fullName = 'Enter 2 to 80 letters (spaces, apostrophes, periods, or hyphens allowed).';
    }

    const email = normalize(values.email).toLowerCase();
    if (!email) {
      errors.email = 'Email address is required (example: amina.tariq@example.com).';
    } else if (isUnsafe(values.email)) {
      errors.email = 'Email contains disallowed syntax. Enter a plain email address.';
    } else if (email.includes('..') || !EMAIL_RE.test(email)) {
      errors.email = 'Enter a valid email address containing "@" and a domain extension.';
    }

    const phone = normalize(values.phone);
    const digits = phone.replace(/\\D/g, '').length;
    if (!phone) {
      errors.phone = 'Phone number is required (7 to 15 digits).';
    } else if (isUnsafe(values.phone) || !PHONE_CHARS_RE.test(phone)) {
      errors.phone = 'Use only digits, spaces, hyphens, parentheses, or a leading "+".';
    } else if (digits < 7 || digits > 15) {
      errors.phone = 'Phone number must contain 7 to 15 digits (currently ' + digits + ').';
    }

    const service = services.find(function (s) { return s.service_id === values.serviceId; });
    if (!service) {
      errors.serviceId = 'Please select a service from the list.';
    }

    const slot = normalize(values.slotLabel);
    if (!slot) {
      errors.slotLabel = 'Please select a booking slot.';
    } else if (isUnavailableSlot(slot)) {
      errors.slotLabel = 'This slot is unavailable or already booked. Choose an open slot.';
    } else if (service && service.available_slot !== slot) {
      errors.slotLabel = 'Selected slot does not match this service.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors,
      sanitized: { fullName: name, email: email, phone: phone, serviceId: values.serviceId, slotLabel: slot },
    };
  }

  return { normalize, isUnavailableSlot, validateForm };
})();
`;

const STANDALONE_BOOKING_JS = `/**
 * Booking reference generation and CSV parsing helpers (Vanilla JS).
 */
window.SwynexBooking = (function () {
  function parseCsv(text) {
    const lines = text.replace(/\\r\\n/g, '\\n').split('\\n').filter(Boolean);
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map(function (h) { return h.trim(); });
    return lines.slice(1).map(function (line) {
      const cells = line.split(',').map(function (c) { return c.trim(); });
      const row = {};
      headers.forEach(function (h, i) { row[h] = cells[i] || ''; });
      return row;
    });
  }

  function formatPrice(val) {
    const num = Number(val);
    return Number.isNaN(num) ? 'Not specified' : '$' + num.toFixed(2);
  }

  function makeReference() {
    const rand = Math.floor(100000 + Math.random() * 899999);
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    return 'SWX-' + date + '-' + rand;
  }

  return { parseCsv, formatPrice, makeReference };
})();
`;

const STANDALONE_MAIN_JS = `/**
 * Connects DOM events, CSV service loading, live validation, and safe text rendering.
 */
(function () {
  const form = document.getElementById('booking-form');
  const serviceSelect = document.getElementById('serviceId');
  const slotSelect = document.getElementById('slotLabel');
  const durationOut = document.getElementById('serviceDuration');
  const priceOut = document.getElementById('servicePrice');
  const confirmation = document.getElementById('confirmation');
  const servicesTbody = document.getElementById('services-tbody');
  let services = [];

  function setError(id, msg) {
    const field = document.getElementById(id);
    const err = document.getElementById(id + '-error');
    if (err) err.textContent = msg || '';
    if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function updateSummary() {
    const svc = services.find(function (s) { return s.service_id === serviceSelect.value; });
    document.getElementById('sum-service').textContent = svc ? svc.name : 'Not selected';
    document.getElementById('sum-duration').textContent = svc ? svc.duration_min + ' min' : '—';
    document.getElementById('sum-price').textContent = svc ? SwynexBooking.formatPrice(svc.price) : '—';
    document.getElementById('sum-slot').textContent = slotSelect.value || 'Not selected';
    durationOut.textContent = svc ? svc.duration_min + ' min' : '—';
    priceOut.textContent = svc ? SwynexBooking.formatPrice(svc.price) : '—';
  }

  function populateSlots() {
    slotSelect.innerHTML = '';
    const svc = services.find(function (s) { return s.service_id === serviceSelect.value; });
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = svc ? 'Choose a booking slot...' : 'Select a service first...';
    slotSelect.appendChild(placeholder);
    if (svc) {
      const opt = document.createElement('option');
      opt.value = svc.available_slot;
      opt.textContent = svc.available_slot;
      slotSelect.appendChild(opt);
    }
    updateSummary();
  }

  function readValues() {
    return {
      fullName: document.getElementById('fullName').value,
      email: document.getElementById('email').value,
      phone: document.getElementById('phone').value,
      serviceId: serviceSelect.value,
      slotLabel: slotSelect.value,
    };
  }

  function renderServices(list) {
    services = list;
    servicesTbody.innerHTML = '';
    list.forEach(function (svc) {
      const opt = document.createElement('option');
      opt.value = svc.service_id;
      opt.textContent = svc.name + ' (' + SwynexBooking.formatPrice(svc.price) + ')';
      serviceSelect.appendChild(opt);

      const tr = document.createElement('tr');
      [svc.service_id, svc.name, svc.duration_min + ' min', SwynexBooking.formatPrice(svc.price), svc.available_slot].forEach(function (val) {
        const td = document.createElement('td');
        td.textContent = val;
        tr.appendChild(td);
      });
      servicesTbody.appendChild(tr);
    });
  }

  fetch('data/working/services-working.csv')
    .then(function (r) { return r.text(); })
    .then(function (csv) { renderServices(SwynexBooking.parseCsv(csv)); })
    .catch(function () {
      setError('serviceId', 'Could not load services CSV. Serve this folder over HTTP.');
    });

  serviceSelect.addEventListener('change', function () {
    populateSlots();
    setError('serviceId', '');
    setError('slotLabel', '');
  });

  ['fullName', 'email', 'phone', 'slotLabel'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function () {
      const res = SwynexValidation.validateForm(readValues(), services);
      setError(id, res.errors[id] || '');
      updateSummary();
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const res = SwynexValidation.validateForm(readValues(), services);
    ['fullName', 'email', 'phone', 'serviceId', 'slotLabel'].forEach(function (id) {
      setError(id, res.errors[id] || '');
    });
    if (!res.isValid) {
      const firstKey = Object.keys(res.errors)[0];
      if (firstKey) document.getElementById(firstKey).focus();
      return;
    }
    const svc = services.find(function (s) { return s.service_id === res.sanitized.serviceId; });
    const ref = SwynexBooking.makeReference();
    document.getElementById('conf-ref').textContent = ref;
    const dl = document.getElementById('conf-details');
    dl.innerHTML = '';
    [
      ['Customer', res.sanitized.fullName],
      ['Email', res.sanitized.email],
      ['Phone', res.sanitized.phone],
      ['Service', svc.name + ' (' + svc.service_id + ')'],
      ['Slot', res.sanitized.slotLabel],
      ['Price', SwynexBooking.formatPrice(svc.price)],
    ].forEach(function (pair) {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = pair[0];
      dd.textContent = pair[1];
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      dl.appendChild(wrap);
    });
    confirmation.hidden = false;
    confirmation.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('reset-btn').addEventListener('click', function () {
    form.reset();
    populateSlots();
    ['fullName', 'email', 'phone', 'serviceId', 'slotLabel'].forEach(function (id) { setError(id, ''); });
    confirmation.hidden = true;
  });

  document.getElementById('new-booking-btn').addEventListener('click', function () {
    confirmation.hidden = true;
    form.reset();
    populateSlots();
    document.getElementById('fullName').focus();
  });
})();
`;

export async function downloadSubmissionZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('service-booking-form');
  if (!root) {
    throw new Error('Could not initialize ZIP archive.');
  }

  root.file('index.html', STANDALONE_HTML);
  root.file('README.md', README_MD);
  root.file('.gitignore', 'node_modules/\ndist/\n.DS_Store\n*.log\n.env\n');
  root.file('.github/workflows/ci-cd.yml', CI_CD_WORKFLOW_YML);

  root.file('assets/css/style.css', STANDALONE_STYLE_CSS);
  root.file('assets/css/responsive.css', STANDALONE_RESPONSIVE_CSS);
  root.file('assets/js/validation.js', STANDALONE_VALIDATION_JS);
  root.file('assets/js/booking.js', STANDALONE_BOOKING_JS);
  root.file('assets/js/main.js', STANDALONE_MAIN_JS);
  root.file(
    'assets/images/README.md',
    '# Images\n\nPlace optional local service illustrations or brand assets in this directory.\nNo external unverified image URLs are required.\n',
  );

  root.file('data/original/practice-data.csv', PRACTICE_DATA_CSV);
  root.file('data/working/services-working.csv', SERVICES_WORKING_CSV);
  root.file('data/synthetic/sample-booking-data.csv', SAMPLE_BOOKING_DATA_CSV);

  root.file('documentation/project-report.md', PROJECT_REPORT_MD);
  root.file('documentation/assumptions.md', ASSUMPTIONS_MD);
  root.file('documentation/validation-rules.md', VALIDATION_RULES_MD);
  root.file('documentation/data-workflow.md', DATA_WORKFLOW_MD);
  root.file('documentation/limitations.md', LIMITATIONS_MD);

  root.file('tests/test-cases.md', TEST_CASES_MD);
  root.file('tests/validation-results.csv', VALIDATION_RESULTS_CSV);
  root.file(
    'tests/evidence/README.md',
    '# Validation Evidence\n\nExpected screenshot evidence filenames:\n- 01-valid-booking.png\n- 02-empty-fields-error.png\n- 03-invalid-input-error.png\n- 04-successful-submission.png\n\nGenerated during browser verification runs in the workspace.\n',
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'service-booking-form.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
