/**
 * Live browser-executable validation test suite powering the Test Evidence view.
 * Runs the exact same pure validation and security logic used by the booking form.
 */

import { ServiceRecord } from './csvParser';
import { escapeHtml, sanitizeCsvCell } from './security';
import { BookingFormValues, validateBookingForm } from './validation';

export interface ExecutedTestCase {
  id: string;
  title: string;
  category: 'Functional' | 'Validation' | 'Security' | 'Accessibility';
  inputSummary: string;
  expected: string;
  actual: string;
  passed: boolean;
  evidenceFile: string;
}

export function runValidationTestSuite(services: ServiceRecord[]): ExecutedTestCase[] {
  const openService = services.find((svc) => svc.slots.some((s) => s.available));
  const openSlot = openService?.slots.find((s) => s.available)?.label ?? '2026-12-28 11:00';
  const unavailableService = services.find((svc) => svc.slots.some((s) => !s.available));
  const unavailableSlot =
    unavailableService?.slots.find((s) => !s.available)?.label ?? 'Booked (Unavailable)';

  const cases: {
    id: string;
    title: string;
    category: ExecutedTestCase['category'];
    input: BookingFormValues;
    inputSummary: string;
    expected: string;
    evidenceFile: string;
    evaluate: (result: ReturnType<typeof validateBookingForm>) => {
      passed: boolean;
      actual: string;
    };
  }[] = [
    {
      id: 'TC-01',
      title: 'Normal valid booking',
      category: 'Functional',
      inputSummary: `Amina Tariq · amina.tariq@example.com · +92 300 555 0142 · ${openService?.service_id ?? 'SRV-102'}`,
      input: {
        fullName: 'Amina Tariq',
        email: 'amina.tariq@example.com',
        phone: '+92 300 555 0142',
        serviceId: openService?.service_id ?? 'SRV-102',
        slotLabel: openSlot,
      },
      expected: 'All fields accepted with zero errors and sanitized values ready for confirmation.',
      evidenceFile: 'tests/evidence/01-valid-booking.png',
      evaluate: (res) => ({
        passed: res.isValid && Object.keys(res.errors).length === 0,
        actual: res.isValid
          ? 'Validation passed (0 errors); ready for demo confirmation.'
          : `Unexpected errors: ${Object.keys(res.errors).join(', ')}.`,
      }),
    },
    {
      id: 'TC-02',
      title: 'Missing required fields',
      category: 'Validation',
      inputSummary: 'All 5 fields submitted blank',
      input: {
        fullName: '',
        email: '',
        phone: '',
        serviceId: '',
        slotLabel: '',
      },
      expected: 'Submission blocked with actionable errors for all 5 required fields.',
      evidenceFile: 'tests/evidence/02-empty-fields-error.png',
      evaluate: (res) => {
        const count = Object.keys(res.errors).length;
        return {
          passed: !res.isValid && count === 5,
          actual: `Submission blocked with ${count}/5 required-field error messages.`,
        };
      },
    },
    {
      id: 'TC-03',
      title: 'Invalid email address',
      category: 'Validation',
      inputSummary: 'Email: bilal-invalid-email',
      input: {
        fullName: 'Bilal Hassan',
        email: 'bilal-invalid-email',
        phone: '+92 300 555 0199',
        serviceId: openService?.service_id ?? 'SRV-101',
        slotLabel: openSlot,
      },
      expected: 'Email field rejected with "@" and domain extension recovery instruction.',
      evidenceFile: 'tests/evidence/03-invalid-input-error.png',
      evaluate: (res) => ({
        passed: !res.isValid && Boolean(res.errors.email) && !res.errors.fullName,
        actual: res.errors.email ?? 'No email error returned.',
      }),
    },
    {
      id: 'TC-04',
      title: 'Invalid phone number',
      category: 'Validation',
      inputSummary: 'Phone: 1234 (4 digits)',
      input: {
        fullName: "Clara O'Connor",
        email: 'clara.oconnor@example.com',
        phone: '1234',
        serviceId: openService?.service_id ?? 'SRV-103',
        slotLabel: openSlot,
      },
      expected: 'Phone rejected while valid apostrophe name (O\'Connor) is accepted.',
      evidenceFile: 'tests/evidence/03-invalid-input-error.png',
      evaluate: (res) => ({
        passed: !res.isValid && Boolean(res.errors.phone) && !res.errors.fullName,
        actual: res.errors.phone ?? 'No phone error returned.',
      }),
    },
    {
      id: 'TC-05',
      title: 'Unavailable booking slot',
      category: 'Validation',
      inputSummary: `${unavailableService?.service_id ?? 'SRV-106'} · ${unavailableSlot}`,
      input: {
        fullName: 'David Mensah',
        email: 'david.mensah@example.com',
        phone: '+1 415 555 0188',
        serviceId: unavailableService?.service_id ?? 'SRV-106',
        slotLabel: unavailableSlot,
      },
      expected: 'Unavailable or already-booked slot rejected with clear selection advice.',
      evidenceFile: 'tests/evidence/03-invalid-input-error.png',
      evaluate: (res) => ({
        passed: !res.isValid && Boolean(res.errors.slotLabel),
        actual: res.errors.slotLabel ?? 'Unavailable slot was not rejected.',
      }),
    },
    {
      id: 'TC-06',
      title: 'XSS payload rejection',
      category: 'Security',
      inputSummary: 'Full Name: <script>alert(1)</script>',
      input: {
        fullName: '<script>alert(1)</script>',
        email: 'test@example.com',
        phone: '+1 415 555 0123',
        serviceId: openService?.service_id ?? 'SRV-101',
        slotLabel: openSlot,
      },
      expected: 'Script markup flagged, blocked from submission, and safely HTML-escaped.',
      evidenceFile: 'tests/evidence/03-invalid-input-error.png',
      evaluate: (res) => {
        const escaped = escapeHtml('<script>alert(1)</script>');
        const safeEscaped = !escaped.includes('<script>');
        return {
          passed: !res.isValid && res.securityFlags.includes('fullName') && safeEscaped,
          actual: res.errors.fullName ?? 'XSS input was not flagged.',
        };
      },
    },
    {
      id: 'TC-07',
      title: 'SQL injection pattern rejection',
      category: 'Security',
      inputSummary: "Full Name: Eve' OR '1'='1; --",
      input: {
        fullName: "Eve' OR '1'='1; --",
        email: 'eve@example.com',
        phone: '+1 415 555 0177',
        serviceId: openService?.service_id ?? 'SRV-104',
        slotLabel: openSlot,
      },
      expected: 'SQL boolean-tautology payload rejected and CSV formula cells neutralized.',
      evidenceFile: 'tests/evidence/03-invalid-input-error.png',
      evaluate: (res) => {
        const formulaSafe = sanitizeCsvCell('=CMD|calc').startsWith("'=");
        return {
          passed: !res.isValid && res.securityFlags.includes('fullName') && formulaSafe,
          actual: res.errors.fullName ?? 'SQLi input was not flagged.',
        };
      },
    },
  ];

  return cases.map((tc) => {
    const result = validateBookingForm(tc.input, services);
    const outcome = tc.evaluate(result);
    return {
      id: tc.id,
      title: tc.title,
      category: tc.category,
      inputSummary: tc.inputSummary,
      expected: tc.expected,
      actual: outcome.actual,
      passed: outcome.passed,
      evidenceFile: tc.evidenceFile,
    };
  });
}
