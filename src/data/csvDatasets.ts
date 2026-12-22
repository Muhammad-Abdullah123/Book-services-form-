/**
 * Embedded CSV datasets matching the SWYNEX required directory layout:
 * - data/original/practice-data.csv (unmodified input baseline)
 * - data/working/services-working.csv (working copy preserving all required columns)
 * - data/synthetic/sample-booking-data.csv (synthetic sample booking inputs for testing)
 */

export const PRACTICE_DATA_CSV = `service_id,name,duration_min,price,available_slot
SRV-101,UI/UX Design Review,60,85,2026-12-28 09:30
SRV-102,Frontend Code Audit,90,120,2026-12-28 11:00
SRV-103,Accessibility Consultation,45,70,2026-12-28 14:00
SRV-104,Responsive Layout Fix,120,150,2026-12-29 10:00
SRV-105,Performance Optimization,75,110,2026-12-29 15:30
SRV-106,Security Hygiene Check,60,95,Booked (Unavailable)`;

export const SERVICES_WORKING_CSV = `service_id,name,duration_min,price,available_slot
SRV-101,UI/UX Design Review,60,85,2026-12-28 09:30
SRV-102,Frontend Code Audit,90,120,2026-12-28 11:00
SRV-103,Accessibility Consultation,45,70,2026-12-28 14:00
SRV-104,Responsive Layout Fix,120,150,2026-12-29 10:00
SRV-105,Performance Optimization,75,110,2026-12-29 15:30
SRV-106,Security Hygiene Check,60,95,Booked (Unavailable)`;

export const SAMPLE_BOOKING_DATA_CSV = `test_id,full_name,email,phone,service_id,selected_slot,expected_result
TC-01,Amina Tariq,amina.tariq@example.com,+92 300 555 0142,SRV-102,2026-12-28 11:00,Valid - Confirmation displayed
TC-02,,,,, ,Invalid - Required-field errors displayed
TC-03,Bilal Hassan,bilal-invalid-email,+92 300 555 0199,SRV-101,2026-12-28 09:30,Invalid - Email format error displayed
TC-04,Clara O'Connor,clara.oconnor@example.com,1234,SRV-103,2026-12-28 14:00,Invalid - Phone digit length error displayed
TC-05,David Mensah,david.mensah@example.com,+1 415 555 0188,SRV-106,Booked (Unavailable),Invalid - Unavailable slot rejected
TC-06,<script>alert(1)</script>,test@example.com,+1 415 555 0123,SRV-101,2026-12-28 09:30,Blocked - XSS markup rejected
TC-07,Eve' OR '1'='1; --,eve@example.com,+1 415 555 0177,SRV-104,2026-12-29 10:00,Blocked - SQL injection syntax rejected`;

export const VALIDATION_RESULTS_CSV = `test_id,scenario,input_summary,expected_result,actual_result,status,evidence_file
TC-01,Normal valid booking,"Amina Tariq, valid email/phone, SRV-102, open slot",Form accepted and demo confirmation displayed,Accepted; SWX reference generated and summary shown,PASS,tests/evidence/01-valid-booking.png
TC-02,Missing required fields,"All fields left blank on submit",All five required-field errors shown and submit blocked,Five field-level alerts displayed and focus moved to Full Name,PASS,tests/evidence/02-empty-fields-error.png
TC-03,Invalid email address,"bilal-invalid-email",Email rejected with actionable correction message,Rejected with "@" and domain guidance message,PASS,tests/evidence/03-invalid-input-error.png
TC-04,Invalid phone number,"1234 (4 digits)",Phone rejected showing current digit count,Rejected requiring 7 to 15 digits (currently 4),PASS,tests/evidence/03-invalid-input-error.png
TC-05,Unavailable slot selection,"SRV-106 with Booked (Unavailable)",Unavailable slot rejected and submit blocked,Rejected instructing user to choose an open slot,PASS,tests/evidence/03-invalid-input-error.png
TC-06,XSS payload rejection,"<script>alert(1)</script> in full name",Markup rejected without execution and safe text preserved,Rejected before submission; zero script execution,PASS,tests/evidence/03-invalid-input-error.png
TC-07,SQL injection syntax,"Eve' OR '1'='1; -- in full name",SQLi pattern rejected with safe correction message,Rejected with plain-letter instruction,PASS,tests/evidence/03-invalid-input-error.png
TC-08,Successful submission,"Valid booking confirmed after error recovery",Demo-only confirmation receipt shown and stored locally,Confirmation screen rendered with receipt download,PASS,tests/evidence/04-successful-submission.png`;

export interface DatasetInfo {
  id: 'original' | 'working' | 'synthetic';
  title: string;
  path: string;
  description: string;
  csv: string;
}

export const DATASETS: DatasetInfo[] = [
  {
    id: 'original',
    title: 'Original Input',
    path: 'data/original/practice-data.csv',
    description:
      'Preserved baseline CSV dataset. No official practice-data.csv was attached in the workspace, so this structured synthetic baseline uses the exact required five-column schema.',
    csv: PRACTICE_DATA_CSV,
  },
  {
    id: 'working',
    title: 'Working Copy',
    path: 'data/working/services-working.csv',
    description:
      'Derived working dataset read by the booking form. You can upload your own practice-data.csv to replace this active working view without touching the baseline.',
    csv: SERVICES_WORKING_CSV,
  },
  {
    id: 'synthetic',
    title: 'Sample Bookings',
    path: 'data/synthetic/sample-booking-data.csv',
    description:
      'Synthetic test records covering valid input, missing fields, malformed email/phone, unavailable slot selection, XSS payloads, and SQL injection patterns.',
    csv: SAMPLE_BOOKING_DATA_CSV,
  },
];
