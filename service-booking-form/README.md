# SWYNEX Service Booking Form

A responsive, accessible, demonstration-only service booking form built for the **SWYNEX Web Development Internship**.

## Features

- **Customer & service details** populated from CSV datasets (`service_id`, `name`, `duration_min`, `price`, `available_slot`)
- **Actionable client-side validation** with real-time error clearing and focus management
- **Security safeguards**: strict input normalization, HTML escaping, XSS & SQL-injection pattern rejection, and CSV formula-injection neutralization
- **Accessible markup**: semantic HTML5, explicit `<label>` associations, `aria-invalid`, `aria-describedby`, `role="alert"`, keyboard navigation, and visible focus rings
- **Demonstration-only confirmation**: generates a local booking reference (`SWX-YYYYMMDD-XXXXXX`) without processing real payments or connecting to live accounts
- **Automated testing & CI/CD**: unit tests via `node:test` plus a multi-stage GitHub Actions pipeline

## Folder Structure

```text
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
```

## Quick Start (Standalone HTML/CSS/JS)

Serve the `service-booking-form/` folder with any local HTTP server (so `fetch()` can read the CSV files):

## License & Notice

Synthetic demonstration project. Do not enter real payment details or sensitive personal information.
