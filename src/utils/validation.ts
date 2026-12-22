/**
 * Pure validation rules for the SWYNEX Service Booking Form.
 *
 * Every error message includes:
 * 1. What went wrong
 * 2. How the user can fix it
 */

import { ServiceRecord, isSlotUnavailable } from './csvParser';
import { inspectSecurity, normalizeInput } from './security';

export interface BookingFormValues {
  fullName: string;
  email: string;
  phone: string;
  serviceId: string;
  slotLabel: string;
}

export type BookingFieldKey = keyof BookingFormValues;

export interface ValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  serviceId?: string;
  slotLabel?: string;
}

export interface ValidationSummary {
  isValid: boolean;
  errors: ValidationErrors;
  sanitizedValues: BookingFormValues;
  securityFlags: BookingFieldKey[];
}

// Allows letters (including accented Unicode letters), spaces, hyphens, apostrophes, and periods.
const FULL_NAME_PATTERN = /^[\p{L}][\p{L}\s'.-]{1,79}$/u;

// Strict practical email format check (RFC-style local@domain.tld without spaces or double dots).
const EMAIL_PATTERN =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._+-]{0,62}[a-zA-Z0-9])?@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,24}$/;

// Allows optional leading +, digits, spaces, hyphens, and parentheses.
const PHONE_CHARS_PATTERN = /^\+?[0-9\s()-]+$/;

export function validateFullName(rawValue: string): {
  error?: string;
  sanitized: string;
  securityFlagged: boolean;
} {
  const sanitized = normalizeInput(rawValue);
  if (!sanitized) {
    return {
      error:
        'Full name is required. Enter your first and last name (2 to 80 characters).',
      sanitized,
      securityFlagged: false,
    };
  }

  const security = inspectSecurity(rawValue);
  if (!security.safe) {
    return {
      error:
        'Full name contains disallowed characters or script/query syntax. Remove symbols like <, >, or SQL keywords and enter plain letters.',
      sanitized: security.sanitizedText,
      securityFlagged: true,
    };
  }

  if (sanitized.length < 2) {
    return {
      error:
        'Full name is too short. Enter at least 2 characters, such as "Amina Tariq".',
      sanitized,
      securityFlagged: false,
    };
  }

  if (sanitized.length > 80) {
    return {
      error:
        'Full name exceeds 80 characters. Shorten it to your standard first and last name.',
      sanitized,
      securityFlagged: false,
    };
  }

  if (!FULL_NAME_PATTERN.test(sanitized)) {
    return {
      error:
        'Full name should contain only letters, spaces, apostrophes, periods, or hyphens. Remove numbers and special characters.',
      sanitized,
      securityFlagged: false,
    };
  }

  return { sanitized, securityFlagged: false };
}

export function validateEmail(rawValue: string): {
  error?: string;
  sanitized: string;
  securityFlagged: boolean;
} {
  const sanitized = normalizeInput(rawValue).toLowerCase();
  if (!sanitized) {
    return {
      error:
        'Email address is required. Enter a valid address such as name@example.com.',
      sanitized,
      securityFlagged: false,
    };
  }

  const security = inspectSecurity(rawValue);
  if (!security.safe) {
    return {
      error:
        'Email contains disallowed markup or query patterns. Enter only a plain email address like name@example.com.',
      sanitized: security.sanitizedText.toLowerCase(),
      securityFlagged: true,
    };
  }

  if (sanitized.includes('..') || !EMAIL_PATTERN.test(sanitized)) {
    return {
      error:
        'Enter a valid email address with one "@" symbol and a domain extension (for example, amina.tariq@example.com).',
      sanitized,
      securityFlagged: false,
    };
  }

  if (sanitized.length > 120) {
    return {
      error: 'Email address must be 120 characters or fewer.',
      sanitized,
      securityFlagged: false,
    };
  }

  return { sanitized, securityFlagged: false };
}

export function validatePhone(rawValue: string): {
  error?: string;
  sanitized: string;
  securityFlagged: boolean;
} {
  const sanitized = normalizeInput(rawValue);
  if (!sanitized) {
    return {
      error:
        'Phone number is required. Enter 7 to 15 digits (for example, +92 300 555 0142).',
      sanitized,
      securityFlagged: false,
    };
  }

  const security = inspectSecurity(rawValue);
  if (!security.safe) {
    return {
      error:
        'Phone number contains disallowed characters or script/query syntax. Use only digits, spaces, parentheses, hyphens, or a leading "+".',
      sanitized: security.sanitizedText,
      securityFlagged: true,
    };
  }

  if (!PHONE_CHARS_PATTERN.test(sanitized)) {
    return {
      error:
        'Phone number contains invalid characters. Use only digits, spaces, hyphens, parentheses, or a leading "+".',
      sanitized,
      securityFlagged: false,
    };
  }

  const digitCount = sanitized.replace(/\D/g, '').length;
  if (digitCount < 7 || digitCount > 15) {
    return {
      error: `Phone number must contain between 7 and 15 digits (currently ${digitCount}). Add the missing area or country code digits.`,
      sanitized,
      securityFlagged: false,
    };
  }

  return { sanitized, securityFlagged: false };
}

export function validateServiceSelection(
  serviceId: string,
  services: ServiceRecord[],
): {
  error?: string;
  selectedService?: ServiceRecord;
  securityFlagged: boolean;
} {
  const cleanedId = normalizeInput(serviceId);
  if (!cleanedId) {
    return {
      error:
        'Please select a service from the list to view its duration, price, and available booking slots.',
      securityFlagged: false,
    };
  }

  const security = inspectSecurity(serviceId);
  if (!security.safe) {
    return {
      error:
        'Selected service identifier is invalid. Choose a service directly from the dropdown menu.',
      securityFlagged: true,
    };
  }

  const match = services.find((svc) => svc.service_id === cleanedId);
  if (!match) {
    return {
      error:
        'The selected service was not found in the active CSV dataset. Choose an existing service from the list.',
      securityFlagged: false,
    };
  }

  return { selectedService: match, securityFlagged: false };
}

export function validateSlotSelection(
  slotLabel: string,
  selectedService?: ServiceRecord,
): {
  error?: string;
  sanitized: string;
  securityFlagged: boolean;
} {
  const sanitized = normalizeInput(slotLabel);
  if (!sanitized) {
    return {
      error: selectedService
        ? 'Please choose a booking slot for the selected service.'
        : 'Select a service first, then pick an available booking slot.',
      sanitized,
      securityFlagged: false,
    };
  }

  const security = inspectSecurity(slotLabel);
  if (!security.safe) {
    return {
      error:
        'Selected booking slot contains invalid syntax. Choose a slot directly from the list.',
      sanitized: security.sanitizedText,
      securityFlagged: true,
    };
  }

  if (isSlotUnavailable(sanitized)) {
    return {
      error:
        'This time slot is unavailable or already booked. Select an available slot from the list or choose another service.',
      sanitized,
      securityFlagged: false,
    };
  }

  if (selectedService) {
    const validSlot = selectedService.slots.find(
      (slot) => slot.label === sanitized,
    );
    if (!validSlot) {
      return {
        error:
          'The chosen slot does not belong to the selected service. Pick one of the listed available slots.',
        sanitized,
        securityFlagged: false,
      };
    }
    if (!validSlot.available) {
      return {
        error:
          validSlot.reason ??
          'This slot is unavailable. Select a different open booking slot.',
        sanitized,
        securityFlagged: false,
      };
    }
  }

  return { sanitized, securityFlagged: false };
}

/**
 * Validates the entire booking form and returns field-level actionable messages.
 */
export function validateBookingForm(
  values: BookingFormValues,
  services: ServiceRecord[],
): ValidationSummary {
  const errors: ValidationErrors = {};
  const securityFlags: BookingFieldKey[] = [];

  const nameRes = validateFullName(values.fullName);
  if (nameRes.error) errors.fullName = nameRes.error;
  if (nameRes.securityFlagged) securityFlags.push('fullName');

  const emailRes = validateEmail(values.email);
  if (emailRes.error) errors.email = emailRes.error;
  if (emailRes.securityFlagged) securityFlags.push('email');

  const phoneRes = validatePhone(values.phone);
  if (phoneRes.error) errors.phone = phoneRes.error;
  if (phoneRes.securityFlagged) securityFlags.push('phone');

  const serviceRes = validateServiceSelection(values.serviceId, services);
  if (serviceRes.error) errors.serviceId = serviceRes.error;
  if (serviceRes.securityFlagged) securityFlags.push('serviceId');

  const slotRes = validateSlotSelection(
    values.slotLabel,
    serviceRes.selectedService,
  );
  if (slotRes.error) errors.slotLabel = slotRes.error;
  if (slotRes.securityFlagged) securityFlags.push('slotLabel');

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitizedValues: {
      fullName: nameRes.sanitized,
      email: emailRes.sanitized,
      phone: phoneRes.sanitized,
      serviceId: serviceRes.selectedService?.service_id ?? normalizeInput(values.serviceId),
      slotLabel: slotRes.sanitized,
    },
    securityFlags,
  };
}

/**
 * Validates a single field for real-time feedback while editing or correcting errors.
 */
export function validateSingleField(
  field: BookingFieldKey,
  values: BookingFormValues,
  services: ServiceRecord[],
): string | undefined {
  switch (field) {
    case 'fullName':
      return validateFullName(values.fullName).error;
    case 'email':
      return validateEmail(values.email).error;
    case 'phone':
      return validatePhone(values.phone).error;
    case 'serviceId':
      return validateServiceSelection(values.serviceId, services).error;
    case 'slotLabel': {
      const svc = services.find(
        (item) => item.service_id === normalizeInput(values.serviceId),
      );
      return validateSlotSelection(values.slotLabel, svc).error;
    }
    default:
      return undefined;
  }
}
