# Project Report: SWYNEX Service Booking Form

## 1. Objective

Design and build a responsive, accessible service booking form that validates user input, blocks invalid or unsafe submissions, reads service records from structured CSV files, and presents a clear demonstration-only confirmation.

## 2. Tools & Architecture

- **Standalone deliverable**: HTML5, CSS3 (modular desktop and responsive stylesheets), and Vanilla JavaScript split into `main.js`, `validation.js`, and `booking.js`.
- **Interactive web preview**: React 19, TypeScript, Tailwind CSS v4, and Vite.
- **Testing**: Node built-in test runner (`node:test`) with `tsx`, plus browser-based checks via headless Chromium.
- **Automation**: GitHub Actions pipeline covering type checking, unit tests, CSV integrity checks, security audit, build, and deployment.

## 3. Security & Sanitization Approach

- **Cross-Site Scripting (XSS) defense**: All user input is rendered exclusively through safe text bindings (`textContent` in vanilla JS, JSX interpolation in React). No `innerHTML` or `dangerouslySetInnerHTML` is used for untrusted values.
- **SQL injection defense**: While this simulation stores no SQL database, input rules explicitly reject boolean-tautology payloads (`' OR '1'='1`), comment markers (`--`, `/*`), and chained SQL statements, while still permitting legitimate names like `Clara O'Connor`. Production backends must pair this with parameterized queries.
- **CSV formula injection defense**: Exported CSV cells starting with `=`, `+`, `-`, `@`, tab, or carriage return are prefixed with a single quote before download.
- **Content Security Policy**: Restrictive CSP meta policy limits resources to expected origins.

## 4. Verification Summary

All 7 automated unit and functional validation tests pass, covering normal booking, empty submissions, invalid email, short phone number, unavailable slot rejection, XSS payload blocking, and SQL-injection pattern rejection.
