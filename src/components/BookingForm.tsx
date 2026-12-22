import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import {
  ConfirmedBooking,
  createConfirmedBooking,
  formatBookingReceiptText,
  triggerTextDownload,
} from '../utils/booking';
import {
  ServiceRecord,
  formatCurrency,
  formatDuration,
} from '../utils/csvParser';
import {
  BookingFieldKey,
  BookingFormValues,
  ValidationErrors,
  validateBookingForm,
  validateSingleField,
} from '../utils/validation';

interface BookingFormProps {
  services: ServiceRecord[];
  onBookingConfirmed: (booking: ConfirmedBooking) => void;
  onViewEvidence: () => void;
}

const STUDIO_BANNER =
  '/src/assets/images/studio_booking_banner_1797949126429.jpg';

const INITIAL_VALUES: BookingFormValues = {
  fullName: '',
  email: '',
  phone: '',
  serviceId: '',
  slotLabel: '',
};

const FIELD_ORDER: BookingFieldKey[] = [
  'fullName',
  'email',
  'phone',
  'serviceId',
  'slotLabel',
];

export function BookingForm({
  services,
  onBookingConfirmed,
  onViewEvidence,
}: BookingFormProps) {
  const [values, setValues] = useState<BookingFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Partial<Record<BookingFieldKey, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  const selectedService = services.find(
    (item) => item.service_id === values.serviceId,
  );
  const selectedSlotOption = selectedService?.slots.find(
    (slot) => slot.label === values.slotLabel,
  );

  const updateField = (field: BookingFieldKey, nextValue: string) => {
    const nextValues: BookingFormValues = {
      ...values,
      [field]: nextValue,
      ...(field === 'serviceId' ? { slotLabel: '' } : {}),
    };
    setValues(nextValues);

    if (touched[field] || submitAttempted) {
      const fieldError = validateSingleField(field, nextValues, services);
      setErrors((prev) => {
        const updated = { ...prev };
        if (fieldError) {
          updated[field] = fieldError;
        } else {
          delete updated[field];
        }
        if (field === 'serviceId') {
          delete updated.slotLabel;
        }
        return updated;
      });
    }
  };

  const handleBlur = (field: BookingFieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fieldError = validateSingleField(field, values, services);
    setErrors((prev) => {
      const updated = { ...prev };
      if (fieldError) {
        updated[field] = fieldError;
      } else {
        delete updated[field];
      }
      return updated;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);

    const summary = validateBookingForm(values, services);
    setErrors(summary.errors);

    if (!summary.isValid) {
      const firstInvalidKey = FIELD_ORDER.find((key) => summary.errors[key]);
      if (firstInvalidKey) {
        const el = document.getElementById(`booking-${firstInvalidKey}`);
        el?.focus();
      }
      return;
    }

    const matchedService = services.find(
      (svc) => svc.service_id === summary.sanitizedValues.serviceId,
    );
    if (!matchedService) {
      setErrors({
        serviceId: 'Selected service could not be found in the active dataset.',
      });
      return;
    }

    const record = createConfirmedBooking(
      summary.sanitizedValues,
      matchedService,
    );
    setConfirmed(record);
    onBookingConfirmed(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setTouched({});
    setSubmitAttempted(false);
    setConfirmed(null);
    setTimeout(() => {
      document.getElementById('booking-fullName')?.focus();
    }, 50);
  };

  const handleDownloadReceipt = () => {
    if (!confirmed) return;
    triggerTextDownload(
      `${confirmed.reference}.txt`,
      formatBookingReceiptText(confirmed),
    );
  };

  const errorCount = Object.keys(errors).length;

  if (confirmed) {
    return (
      <section
        aria-live="polite"
        className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="rounded-xl border border-emerald-200 bg-white p-6 sm:p-10">
          <div className="flex items-start gap-4 border-b border-slate-200 pb-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-emerald-700">
                Demonstration confirmation · No payment processed
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Your session request is confirmed
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                This simulated booking has been recorded locally for the SWYNEX
                internship task. No real account was accessed and no email was
                sent.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 rounded-lg bg-slate-50 px-5 py-4">
            <span className="text-xs font-medium text-slate-500">
              Booking reference
            </span>
            <span
              data-testid="booking-reference"
              className="font-mono text-base font-semibold tabular-nums text-slate-900"
            >
              {confirmed.reference}
            </span>
          </div>

          <dl className="mt-6 divide-y divide-slate-200 text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-500">Customer name</dt>
              <dd className="text-right font-medium text-slate-900">
                {confirmed.customerName}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-500">Email address</dt>
              <dd className="text-right font-medium text-slate-900">
                {confirmed.email}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-500">Phone number</dt>
              <dd className="text-right font-mono tabular-nums text-slate-900">
                {confirmed.phone}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-500">Service</dt>
              <dd className="text-right font-medium text-slate-900">
                {confirmed.serviceName} ·{' '}
                <span className="font-mono text-xs text-slate-500">
                  {confirmed.serviceId}
                </span>
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-500">Duration & price</dt>
              <dd className="text-right font-mono font-medium tabular-nums text-slate-900">
                {formatDuration(confirmed.durationMin)} ·{' '}
                {formatCurrency(confirmed.price)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-500">Selected slot</dt>
              <dd className="text-right font-mono font-medium tabular-nums text-emerald-700">
                {confirmed.slotLabel}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 no-print">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-800 cursor-pointer"
              >
                Book another session
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download receipt
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print
              </button>
            </div>
            <button
              type="button"
              onClick={onViewEvidence}
              className="text-sm font-medium text-blue-700 whitespace-nowrap hover:text-blue-800 hover:underline cursor-pointer"
            >
              View saved records
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="book-service"
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="mb-8 max-w-2xl">
        <p className="text-sm font-medium text-slate-500">
          SWYNEX Web Development Internship · Demonstration only
        </p>
        <h1
          className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          Reserve a service session
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Select a service loaded from our working CSV dataset, choose an open
          time slot, and submit your details. Every field is checked for format
          and safety before confirmation.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          aria-label="Service booking form"
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7"
        >
          {submitAttempted && errorCount > 0 && (
            <div
              role="alert"
              data-testid="form-error-summary"
              className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Please fix {errorCount}{' '}
                  {errorCount === 1 ? 'field' : 'fields'} before submitting.
                </p>
                <p className="mt-0.5 text-red-700">
                  Review the messages beside each highlighted input below.
                </p>
              </div>
            </div>
          )}

          <fieldset className="mb-8">
            <legend className="mb-5 w-full border-b border-slate-200 pb-3 font-display text-lg font-semibold text-slate-900">
              01. Customer details
            </legend>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="booking-fullName"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Full name <span className="text-red-700">*</span>
                </label>
                <input
                  id="booking-fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={values.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  onBlur={() => handleBlur('fullName')}
                  placeholder="e.g. Amina Tariq"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? 'booking-fullName-error' : undefined
                  }
                  className={`block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                    errors.fullName
                      ? 'border-red-400 bg-red-50/40 focus:border-red-600 focus:ring-red-200'
                      : 'border-slate-300 bg-white focus:border-blue-700 focus:ring-blue-100'
                  }`}
                />
                {errors.fullName && (
                  <p
                    id="booking-fullName-error"
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
                  >
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-email"
                    className="mb-1.5 block text-sm font-medium text-slate-800"
                  >
                    Email address <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="booking-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={values.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    placeholder="amina.tariq@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? 'booking-email-error' : undefined
                    }
                    className={`block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-red-400 bg-red-50/40 focus:border-red-600 focus:ring-red-200'
                        : 'border-slate-300 bg-white focus:border-blue-700 focus:ring-blue-100'
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="booking-email-error"
                      role="alert"
                      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
                    >
                      <AlertCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="mb-1.5 block text-sm font-medium text-slate-800"
                  >
                    Phone number <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={values.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    onBlur={() => handleBlur('phone')}
                    placeholder="+92 300 555 0142"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? 'booking-phone-error' : undefined
                    }
                    className={`block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? 'border-red-400 bg-red-50/40 focus:border-red-600 focus:ring-red-200'
                        : 'border-slate-300 bg-white focus:border-blue-700 focus:ring-blue-100'
                    }`}
                  />
                  {errors.phone && (
                    <p
                      id="booking-phone-error"
                      role="alert"
                      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
                    >
                      <AlertCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="mb-8">
            <legend className="mb-5 w-full border-b border-slate-200 pb-3 font-display text-lg font-semibold text-slate-900">
              02. Service details
            </legend>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="booking-serviceId"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Service selection <span className="text-red-700">*</span>
                </label>
                <select
                  id="booking-serviceId"
                  name="serviceId"
                  required
                  value={values.serviceId}
                  onChange={(e) => updateField('serviceId', e.target.value)}
                  onBlur={() => handleBlur('serviceId')}
                  aria-invalid={Boolean(errors.serviceId)}
                  aria-describedby={
                    errors.serviceId ? 'booking-serviceId-error' : undefined
                  }
                  className={`block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
                    errors.serviceId
                      ? 'border-red-400 bg-red-50/40 focus:border-red-600 focus:ring-red-200'
                      : 'border-slate-300 bg-white focus:border-blue-700 focus:ring-blue-100'
                  }`}
                >
                  <option value="">Choose a service...</option>
                  {services.map((service) => (
                    <option key={service.service_id} value={service.service_id}>
                      {service.name || 'Unnamed service'} ({service.service_id}) —{' '}
                      {formatCurrency(service.price)}
                    </option>
                  ))}
                </select>
                {errors.serviceId && (
                  <p
                    id="booking-serviceId-error"
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
                  >
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errors.serviceId}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-4">
                <div>
                  <span className="block text-xs text-slate-500">
                    Service duration
                  </span>
                  <output
                    htmlFor="booking-serviceId"
                    data-testid="selected-duration"
                    className="mt-1 block font-mono text-base font-semibold tabular-nums text-slate-900"
                  >
                    {selectedService
                      ? formatDuration(selectedService.duration_min)
                      : '—'}
                  </output>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">
                    Service price
                  </span>
                  <output
                    htmlFor="booking-serviceId"
                    data-testid="selected-price"
                    className="mt-1 block font-mono text-base font-semibold tabular-nums text-slate-900"
                  >
                    {selectedService
                      ? formatCurrency(selectedService.price)
                      : '—'}
                  </output>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-slotLabel"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Available booking slot <span className="text-red-700">*</span>
                </label>
                <select
                  id="booking-slotLabel"
                  name="slotLabel"
                  required
                  value={values.slotLabel}
                  onChange={(e) => updateField('slotLabel', e.target.value)}
                  onBlur={() => handleBlur('slotLabel')}
                  aria-invalid={Boolean(errors.slotLabel)}
                  aria-describedby={
                    errors.slotLabel ? 'booking-slotLabel-error' : undefined
                  }
                  className={`block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
                    errors.slotLabel
                      ? 'border-red-400 bg-red-50/40 focus:border-red-600 focus:ring-red-200'
                      : 'border-slate-300 bg-white focus:border-blue-700 focus:ring-blue-100'
                  }`}
                >
                  <option value="">
                    {selectedService
                      ? 'Select a booking slot...'
                      : 'Choose a service first...'}
                  </option>
                  {selectedService?.slots.map((slot) => (
                    <option key={slot.id} value={slot.label} disabled={!slot.available}>
                      {slot.label}
                      {!slot.available ? ' — unavailable' : ''}
                    </option>
                  ))}
                </select>
                {selectedService && selectedService.slots.length === 0 && (
                  <p className="mt-1.5 text-xs text-amber-800">
                    No slot value is recorded for this service in the CSV.
                  </p>
                )}
                {errors.slotLabel && (
                  <p
                    id="booking-slotLabel-error"
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700"
                  >
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errors.slotLabel}</span>
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
            >
              Confirm Booking
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear Form
            </button>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Demonstration-only booking simulator. No real payments, customer
            accounts, or external booking services are contacted.
          </p>
        </form>

        <aside className="space-y-6 lg:col-span-5 lg:sticky lg:top-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="relative aspect-[16/9] w-full bg-slate-100">
              {!imageFailed ? (
                <img
                  src={STUDIO_BANNER}
                  alt="Calm modern software consulting studio workspace with pale oak desk and natural window light"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 px-6 text-center">
                  <Calendar className="h-8 w-8 text-blue-700" aria-hidden="true" />
                  <p className="mt-2 font-display text-sm font-semibold text-slate-800">
                    SWYNEX Consulting Studio
                  </p>
                </div>
              )}
            </div>

            <div className="p-6">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Booking summary
              </h2>

              <dl className="mt-4 divide-y divide-slate-200 text-sm">
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-slate-500">Service</dt>
                  <dd className="text-right font-medium text-slate-900">
                    {selectedService ? selectedService.name : 'Not selected'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-slate-500">Service ID</dt>
                  <dd className="font-mono text-xs tabular-nums text-slate-700">
                    {selectedService ? selectedService.service_id : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-1.5 text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Duration
                  </dt>
                  <dd className="font-mono font-medium tabular-nums text-slate-900">
                    {selectedService
                      ? formatDuration(selectedService.duration_min)
                      : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-1.5 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Time slot
                  </dt>
                  <dd
                    className={`text-right font-mono text-xs font-medium tabular-nums ${
                      selectedSlotOption && !selectedSlotOption.available
                        ? 'text-red-700'
                        : selectedSlotOption
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {values.slotLabel || 'Not selected'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 pt-4">
                  <dt className="font-medium text-slate-900">Session fee</dt>
                  <dd className="font-mono text-xl font-bold tabular-nums text-slate-900">
                    {selectedService
                      ? formatCurrency(selectedService.price)
                      : '$0.00'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-slate-900">
                Strict input sanitization active
              </p>
              <p className="mt-1 leading-relaxed text-slate-600">
                Fields are normalized, checked against script markup and SQL
                injection patterns, and rendered as plain text with zero raw
                HTML injection.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
