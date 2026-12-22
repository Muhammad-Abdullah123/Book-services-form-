/**
 * Client-side validation and input sanitization helpers (Vanilla JS).
 */
window.SwynexValidation = (function () {
  const XSS_RE = /<\s*\/?\s*(?:script|iframe|svg|img|object|embed|style|link|meta|a|div)\b|javascript\s*:|on\w+\s*=/i;
  const SQLI_RE = /(?:--(?:\s|$)|\*\/|\/\*|;\s*(?:drop|delete|insert|update|alter|union|select)\b|\b(?:union\s+select|drop\s+table|delete\s+from)\b|'\s*(?:or|and)\s+(?:'[^']*'|\d+)\s*=\s*(?:'[^']*'|'?\d+))/i;
  const NAME_RE = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s'.-]{1,79}$/;
  const EMAIL_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9._+-]{0,62}[a-zA-Z0-9])?@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,24}$/;
  const PHONE_CHARS_RE = /^\+?[0-9\s()-]+$/;

  function normalize(value) {
    return String(value || '').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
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
    const digits = phone.replace(/\D/g, '').length;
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
