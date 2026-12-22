/**
 * Security utilities for strict input sanitization and threat-pattern detection.
 *
 * All DOM rendering in React escapes text automatically; these helpers add a
 * defense-in-depth layer by cleaning control characters, rejecting markup/SQL
 * injection payloads, and neutralizing CSV spreadsheet formulas on export.
 */

export interface SecurityCheckResult {
  safe: boolean;
  reasons: string[];
  sanitizedText: string;
  escapedHtml: string;
}

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/g;

// Detects common XSS vectors such as tags, event handlers, or script URIs.
const XSS_PATTERN =
  /<\s*\/?\s*(?:script|iframe|object|embed|svg|img|style|link|meta|base|form|input|button|textarea|select|a|div|span|body|html)\b|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|on(?:load|error|click|mouseover|focus|blur|submit|change|input|keydown|keyup)\s*=/i;

// Detects common SQL injection patterns while keeping ordinary names (e.g. O'Connor) valid.
const SQLI_PATTERN =
  /(?:--(?:\s|$)|\*\/|\/\*|;\s*(?:drop|delete|insert|update|alter|create|exec|execute|union|select)\b|\b(?:union\s+all\s+select|union\s+select|drop\s+table|delete\s+from|insert\s+into|update\s+\w+\s+set|xp_cmdshell|information_schema)\b|'\s*(?:or|and)\s+(?:'[^']*'|[\d]+)\s*=\s*(?:'[^']*'|'?[\d]+)|"\s*(?:or|and)\s+(?:"[^"]*"|[\d]+)\s*=\s*(?:"[^"]*"|"?[\d]+))/i;

/**
 * Strips ASCII control characters and collapses excessive whitespace.
 */
export function normalizeInput(raw: string): string {
  if (typeof raw !== 'string') {
    return '';
  }
  return raw.replace(CONTROL_CHAR_REGEX, '').replace(/\s+/g, ' ').trim();
}

/**
 * Encodes HTML-significant characters so values are safe in any text/attribute sink.
 */
export function escapeHtml(value: string): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}

/**
 * Neutralizes CSV formula injection (Excel/Sheets evaluating leading =, +, -, @).
 */
export function sanitizeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
}

/**
 * Inspects a user-supplied string for XSS or SQL injection signatures.
 */
export function inspectSecurity(raw: string): SecurityCheckResult {
  const normalized = normalizeInput(raw);
  const reasons: string[] = [];

  if (XSS_PATTERN.test(raw) || /[<>]/.test(normalized)) {
    reasons.push('HTML tags or script-like patterns are not allowed.');
  }

  if (SQLI_PATTERN.test(raw)) {
    reasons.push('SQL command or injection patterns are not allowed.');
  }

  return {
    safe: reasons.length === 0,
    reasons,
    sanitizedText: normalized.replace(/[<>]/g, ''),
    escapedHtml: escapeHtml(normalized),
  };
}

/**
 * Generates a short human-readable booking reference ID using Web Crypto when available.
 */
export function generateBookingReference(prefix = 'SWX'): string {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');

  let randomSegment = '';
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const bytes = new Uint8Array(3);
    globalThis.crypto.getRandomValues(bytes);
    randomSegment = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  } else {
    randomSegment = Math.floor(100000 + Math.random() * 899999).toString();
  }

  return `${prefix}-${datePart}-${randomSegment}`;
}

/**
 * Validates that a URL uses only safe schemes before opening or linking.
 */
export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
