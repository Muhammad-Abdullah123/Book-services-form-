# SWYNEX Service Booking Form

A responsive service-booking interface built with React, TypeScript, Vite, and Tailwind CSS. The project demonstrates a complete booking flow with client-side validation, CSV-driven service data, local confirmation records, and quality/security checks.

> **Demo notice:** This is an internship/demo project. It does not create real appointments, send emails, process payments, or connect to a production booking service. Avoid entering sensitive or real payment information.

## Features

- **Service booking flow** — collect customer details, choose a service, review its duration and price, and select an available time slot.
- **Field-level validation** — clear feedback for missing or malformed values, with focus moved to the first invalid field.
- **CSV service data** — inspect sample datasets, import a custom CSV (up to 1 MB), review schema warnings, and download a safe CSV copy.
- **Booking confirmation** — create a local demo reference, print the confirmation, or download it as a text receipt.
- **Local history** — keep up to 25 recent demo bookings in browser storage; records stay in the current browser.
- **Security and test views** — review input-safety guidance and included validation test evidence.
- **Responsive interface** — keyboard-friendly navigation, visible focus states, reduced-motion support, and layouts for small screens.

## Tech stack

| Area | Technology |
| --- | --- |
| UI | React 19 + TypeScript |
| Build tooling | Vite 8 |
| Styling | Tailwind CSS 4 + custom CSS |
| Icons | Lucide React |
| Data | Local CSV datasets |
| Persistence | Browser `localStorage` |
| Tests | Node test runner via `tsx` |

## Getting started

### Requirements

- Node.js 20.19+ or 22.12+
- npm (or a compatible package manager)

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite (the project is configured to use port `3000`).

### Production build

```bash
npm run build
npm run preview
```

### TypeScript check

```bash
npm run lint
```

### Run validation tests

```bash
npm test
```

The test file covers CSV parsing, valid and invalid booking input, unavailable slots, and basic HTML/CSV injection safeguards.

## Project structure

```text
.
├── index.html
├── package.json
├── vite.config.ts
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── components/
│   │   ├── BookingForm.tsx
│   │   ├── Header.tsx
│   │   ├── ServicesView.tsx
│   │   ├── SecurityRulesView.tsx
│   │   └── TestEvidenceView.tsx
│   ├── data/
│   │   ├── csvDatasets.ts
│   │   └── projectPackage.ts
│   └── utils/
│       ├── booking.ts
│       ├── csvParser.ts
│       ├── security.ts
│       ├── testSuite.ts
│       ├── validation.ts
│       └── validation.test.ts
└── service-booking-form/
    └── Standalone HTML/CSS/JS demo and supporting documentation
```

## Booking workflow

1. Open **Book Service**.
2. Enter a name, email address, and phone number.
3. Select a service to see its duration and fee.
4. Choose an available slot. Unavailable options cannot be selected.
5. Submit the form and review the demo confirmation.
6. Download or print the receipt if needed.

## CSV format

Imported files must include these column names:

```csv
service_id,name,duration_min,price,available_slot
```

The importer checks required columns and data rows before replacing the active working dataset. The original sample data remains unchanged. Files larger than 1 MB are rejected.

## Data and privacy notes

- Booking records are stored in the browser's `localStorage`, not in a remote database.
- Clearing browser site data may remove saved demo records.
- The app does not provide authentication, server-side validation, payment handling, or real appointment availability.
- Client-side checks are useful for a demonstration, but a production booking system must validate all data on a trusted server.

## Deployment

Build the app with `npm run build` and deploy the generated `dist/` directory to a static hosting provider that supports Vite applications. Configure the host to serve `index.html` for application routes if routes are added later.

## Contributing

1. Create a feature branch.
2. Keep changes focused and preserve the demo-only behavior.
3. Run `npm test`, `npm run lint`, and `npm run build`.
4. Open a pull request with a short summary and verification notes.

## License

No license file is currently included. Contact the repository owner before redistributing or reusing this project.
