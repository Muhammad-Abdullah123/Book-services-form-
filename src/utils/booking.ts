/**
 * Booking record creation, formatting, and safe localStorage persistence.
 * Demonstration-only simulation — no real payments or external booking systems.
 */

import { ServiceRecord, formatCurrency, formatDuration } from './csvParser';
import { generateBookingReference } from './security';
import { BookingFormValues } from './validation';

export interface ConfirmedBooking {
  reference: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  durationMin: number | null;
  price: number | null;
  slotLabel: string;
  mode: 'DEMO_SIMULATION';
}

const STORAGE_KEY = 'swynex_demo_bookings_v1';
const MAX_SAVED_BOOKINGS = 25;

export function createConfirmedBooking(
  sanitized: BookingFormValues,
  service: ServiceRecord,
): ConfirmedBooking {
  return {
    reference: generateBookingReference('SWX'),
    createdAt: new Date().toISOString(),
    customerName: sanitized.fullName,
    email: sanitized.email,
    phone: sanitized.phone,
    serviceId: service.service_id,
    serviceName: service.name,
    durationMin: service.duration_min,
    price: service.price,
    slotLabel: sanitized.slotLabel,
    mode: 'DEMO_SIMULATION',
  };
}

export function loadSavedBookings(): ConfirmedBooking[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ConfirmedBooking =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.reference === 'string' &&
        typeof item.customerName === 'string' &&
        typeof item.serviceId === 'string',
    );
  } catch {
    return [];
  }
}

export function saveBooking(booking: ConfirmedBooking): ConfirmedBooking[] {
  const existing = loadSavedBookings();
  const next = [booking, ...existing].slice(0, MAX_SAVED_BOOKINGS);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota exceeded or unavailable; keep in-memory state working.
    }
  }
  return next;
}

export function clearSavedBookings(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted iframes.
    }
  }
}

export function formatBookingReceiptText(booking: ConfirmedBooking): string {
  const submittedDate = new Date(booking.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return [
    'SWYNEX SERVICE BOOKING CONFIRMATION (DEMONSTRATION ONLY)',
    '=======================================================',
    `Reference ID   : ${booking.reference}`,
    `Submitted At   : ${submittedDate}`,
    `Mode           : Simulated Booking (no real payment processed)`,
    '',
    'Customer Details',
    '----------------',
    `Full Name      : ${booking.customerName}`,
    `Email Address  : ${booking.email}`,
    `Phone Number   : ${booking.phone}`,
    '',
    'Service Details',
    '---------------',
    `Service ID     : ${booking.serviceId}`,
    `Service Name   : ${booking.serviceName}`,
    `Duration       : ${formatDuration(booking.durationMin)}`,
    `Price          : ${formatCurrency(booking.price)}`,
    `Selected Slot  : ${booking.slotLabel}`,
    '',
    'Notice: This receipt is generated locally for the SWYNEX Web Development Internship task.',
  ].join('\n');
}

export function triggerTextDownload(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8',
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
