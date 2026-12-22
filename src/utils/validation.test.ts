import test from 'node:test';
import assert from 'node:assert/strict';
import { PRACTICE_DATA_CSV } from '../data/csvDatasets';
import { parseServicesCsv } from './csvParser';
import { escapeHtml, inspectSecurity, sanitizeCsvCell } from './security';
import { validateBookingForm } from './validation';

const parsed = parseServicesCsv(PRACTICE_DATA_CSV);

test('CSV parser preserves required schema and flags unavailable slot', () => {
  assert.equal(parsed.missingColumns.length, 0);
  assert.equal(parsed.rows.length, 6);
  const srv106 = parsed.rows.find((row) => row.service_id === 'SRV-106');
  assert.ok(srv106);
  assert.equal(srv106.slots[0]?.available, false);
});

test('CSV parser flags missing cells without silent replacement', () => {
  const brokenCsv =
    'service_id,name,duration_min,price,available_slot\nSRV-999,,60,,2026-12-30 10:00';
  const result = parseServicesCsv(brokenCsv);
  assert.equal(result.rows[0]?.hasMissingData, true);
  assert.deepEqual(result.rows[0]?.missingFields, ['name', 'price']);
  assert.equal(result.rows[0]?.name, '');
  assert.equal(result.rows[0]?.price, null);
});

test('valid booking submission passes with zero errors', () => {
  const result = validateBookingForm(
    {
      fullName: 'Amina Tariq',
      email: 'amina.tariq@example.com',
      phone: '+92 300 555 0142',
      serviceId: 'SRV-102',
      slotLabel: '2026-12-28 11:00',
    },
    parsed.rows,
  );
  assert.equal(result.isValid, true);
  assert.equal(Object.keys(result.errors).length, 0);
});

test('names with apostrophes are accepted while SQLi tautologies are blocked', () => {
  const legit = validateBookingForm(
    {
      fullName: "Clara O'Connor",
      email: 'clara@example.com',
      phone: '+1 415 555 0100',
      serviceId: 'SRV-101',
      slotLabel: '2026-12-28 09:30',
    },
    parsed.rows,
  );
  assert.equal(legit.isValid, true);

  const sqli = inspectSecurity("Eve' OR '1'='1; --");
  assert.equal(sqli.safe, false);
});

test('empty submission reports errors for all five required fields', () => {
  const result = validateBookingForm(
    {
      fullName: '',
      email: '',
      phone: '',
      serviceId: '',
      slotLabel: '',
    },
    parsed.rows,
  );
  assert.equal(result.isValid, false);
  assert.equal(Object.keys(result.errors).length, 5);
});

test('invalid email, short phone, and unavailable slot are rejected', () => {
  const result = validateBookingForm(
    {
      fullName: 'David Mensah',
      email: 'bad-email-format',
      phone: '1234',
      serviceId: 'SRV-106',
      slotLabel: 'Booked (Unavailable)',
    },
    parsed.rows,
  );
  assert.equal(result.isValid, false);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.slotLabel);
});

test('XSS payloads are flagged, HTML-escaped, and CSV formulas are neutralized', () => {
  const xss = inspectSecurity('<script>alert(1)</script>');
  assert.equal(xss.safe, false);
  assert.equal(escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
  assert.equal(sanitizeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
});
