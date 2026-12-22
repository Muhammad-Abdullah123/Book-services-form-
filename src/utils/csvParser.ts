/**
 * Safe CSV parsing, schema validation, and export helpers.
 *
 * Preserves exact SWYNEX required columns without silently replacing missing values:
 * service_id, name, duration_min, price, available_slot
 */

import { inspectSecurity, normalizeInput, sanitizeCsvCell } from './security';

export const REQUIRED_CSV_COLUMNS = [
  'service_id',
  'name',
  'duration_min',
  'price',
  'available_slot',
] as const;

export type RequiredCsvColumn = (typeof REQUIRED_CSV_COLUMNS)[number];

export interface SlotOption {
  id: string;
  label: string;
  available: boolean;
  reason?: string;
}

export interface ServiceRecord {
  service_id: string;
  name: string;
  duration_min: number | null;
  price: number | null;
  available_slot: string;
  slots: SlotOption[];
  hasMissingData: boolean;
  missingFields: string[];
  rawRowNumber: number;
}

export interface CsvParseResult {
  headers: string[];
  missingColumns: string[];
  rows: ServiceRecord[];
  warnings: string[];
}

export interface RawCsvRow {
  [key: string]: string;
}

/**
 * Splits a single CSV line while respecting double-quoted fields and escaped quotes.
 */
export function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

/**
 * Determines whether a slot text value represents an unavailable booking window.
 */
export function isSlotUnavailable(slotLabel: string): boolean {
  const normalized = slotLabel.toLowerCase().trim();
  if (!normalized) {
    return true;
  }
  return (
    normalized.includes('unavailable') ||
    normalized.includes('booked') ||
    normalized.includes('full') ||
    normalized.includes('closed') ||
    normalized === 'none' ||
    normalized === 'n/a'
  );
}

/**
 * Turns a CSV available_slot cell into selectable slot options.
 * Supports single slots or pipe/semicolon-separated multiple slots.
 */
export function parseSlotOptions(serviceId: string, rawSlotCell: string): SlotOption[] {
  const cleaned = normalizeInput(rawSlotCell);
  if (!cleaned) {
    return [];
  }

  const parts = cleaned
    .split(/[;|]/)
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.map((label, index) => {
    const unavailable = isSlotUnavailable(label);
    return {
      id: `${serviceId}-slot-${index + 1}`,
      label,
      available: !unavailable,
      reason: unavailable
        ? 'This slot is already reserved or closed. Please choose an available slot.'
        : undefined,
    };
  });
}

/**
 * Parses CSV text into validated ServiceRecord rows while flagging missing or risky cells.
 */
export function parseServicesCsv(csvText: string): CsvParseResult {
  const warnings: string[] = [];
  if (typeof csvText !== 'string' || !csvText.trim()) {
    return {
      headers: [],
      missingColumns: [...REQUIRED_CSV_COLUMNS],
      rows: [],
      warnings: ['CSV file is empty.'],
    };
  }

  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.trim().length > 0);

  if (lines.length === 0) {
    return {
      headers: [],
      missingColumns: [...REQUIRED_CSV_COLUMNS],
      rows: [],
      warnings: ['No data rows found in CSV file.'],
    };
  }

  const headers = parseCsvLine(lines[0]).map((header) =>
    normalizeInput(header).toLowerCase(),
  );

  const missingColumns = REQUIRED_CSV_COLUMNS.filter(
    (col) => !headers.includes(col),
  );

  if (missingColumns.length > 0) {
    warnings.push(
      `Missing required CSV columns: ${missingColumns.join(', ')}.`,
    );
  }

  const rows: ServiceRecord[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cells = parseCsvLine(lines[i]);
    const record: RawCsvRow = {};
    headers.forEach((header, idx) => {
      record[header] = cells[idx] ?? '';
    });

    const serviceIdRaw = normalizeInput(record.service_id ?? '');
    const nameRaw = normalizeInput(record.name ?? '');
    const durationRaw = normalizeInput(record.duration_min ?? '');
    const priceRaw = normalizeInput(record.price ?? '');
    const slotRaw = normalizeInput(record.available_slot ?? '');

    // Reject potentially malicious markup/SQL text in imported CSV cells.
    const securityCheck = inspectSecurity(`${serviceIdRaw} ${nameRaw} ${slotRaw}`);
    const safeName = securityCheck.safe ? nameRaw : securityCheck.sanitizedText;
    const safeSlot = securityCheck.safe ? slotRaw : securityCheck.sanitizedText;
    if (!securityCheck.safe) {
      warnings.push(
        `Row ${i + 1} contained disallowed markup or query patterns and was sanitized.`,
      );
    }

    const missingFields: string[] = [];
    if (!serviceIdRaw) missingFields.push('service_id');
    if (!safeName) missingFields.push('name');

    const parsedDuration =
      durationRaw === '' || Number.isNaN(Number(durationRaw))
        ? null
        : Number(durationRaw);
    if (parsedDuration === null) missingFields.push('duration_min');

    const parsedPrice =
      priceRaw === '' || Number.isNaN(Number(priceRaw))
        ? null
        : Number(priceRaw);
    if (parsedPrice === null) missingFields.push('price');

    if (!safeSlot) missingFields.push('available_slot');

    if (missingFields.length > 0) {
      warnings.push(
        `Row ${i + 1} (${serviceIdRaw || 'no ID'}) has missing/invalid values: ${missingFields.join(', ')}. Original values preserved without silent replacement.`,
      );
    }

    rows.push({
      service_id: serviceIdRaw || `MISSING-${i}`,
      name: safeName,
      duration_min: parsedDuration,
      price: parsedPrice,
      available_slot: safeSlot,
      slots: parseSlotOptions(serviceIdRaw || `row-${i}`, safeSlot),
      hasMissingData: missingFields.length > 0,
      missingFields,
      rawRowNumber: i + 1,
    });
  }

  return {
    headers,
    missingColumns,
    rows,
    warnings,
  };
}

/**
 * Parses a generic CSV file into headers and raw row objects for preview tables.
 */
export function parseGenericCsv(csvText: string): {
  headers: string[];
  rows: string[][];
} {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.trim().length > 0);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  return {
    headers: parseCsvLine(lines[0]),
    rows: lines.slice(1).map((line) => parseCsvLine(line)),
  };
}

/**
 * Converts rows to a formula-safe CSV string ready for download.
 */
export function toSafeCsv(headers: string[], rows: (string | number)[][]): string {
  const headerLine = headers.map((h) => sanitizeCsvCell(h)).join(',');
  const dataLines = rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(','));
  return [headerLine, ...dataLines].join('\n');
}

export function formatCurrency(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) {
    return 'Not specified';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDuration(minutes: number | null): string {
  if (minutes === null || Number.isNaN(minutes)) {
    return 'Not specified';
  }
  return `${minutes} min`;
}
