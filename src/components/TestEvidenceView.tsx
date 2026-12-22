import {
  CheckCircle2,
  Download,
  FolderArchive,
  Play,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { VALIDATION_RESULTS_CSV } from '../data/csvDatasets';
import { downloadSubmissionZip } from '../data/projectPackage';
import {
  ConfirmedBooking,
  triggerTextDownload,
} from '../utils/booking';
import {
  ServiceRecord,
  formatCurrency,
  formatDuration,
} from '../utils/csvParser';
import {
  ExecutedTestCase,
  runValidationTestSuite,
} from '../utils/testSuite';

interface TestEvidenceViewProps {
  services: ServiceRecord[];
  savedBookings: ConfirmedBooking[];
  onClearBookings: () => void;
}

export function TestEvidenceView({
  services,
  savedBookings,
  onClearBookings,
}: TestEvidenceViewProps) {
  const [results, setResults] = useState<ExecutedTestCase[]>(() =>
    runValidationTestSuite(services),
  );
  const [lastRunAt, setLastRunAt] = useState<string>(() =>
    new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  );
  const [zipping, setZipping] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const handleRunSuite = () => {
    const next = runValidationTestSuite(services);
    setResults(next);
    setLastRunAt(
      new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    );
  };

  const handleDownloadZip = async () => {
    setZipping(true);
    setZipError(null);
    try {
      await downloadSubmissionZip();
    } catch {
      setZipError('Could not generate the submission ZIP file. Please try again.');
    } finally {
      setZipping(false);
    }
  };

  const passedCount = results.filter((item) => item.passed).length;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-slate-500">
            Live validation assertions · Submission packaging
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Test evidence & package
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Run the live validation and security test suite against the active
            CSV dataset, inspect saved demonstration bookings, or download the
            complete standalone SWYNEX submission folder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRunSuite}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <Play className="h-4 w-4 text-blue-700" aria-hidden="true" />
            Run tests
          </button>
          <button
            type="button"
            onClick={() =>
              triggerTextDownload(
                'validation-results.csv',
                VALIDATION_RESULTS_CSV,
                'text/csv;charset=utf-8',
              )
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Results CSV
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={zipping}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
          >
            <FolderArchive className="h-4 w-4" aria-hidden="true" />
            {zipping ? 'Preparing ZIP...' : 'Download ZIP Package'}
          </button>
        </div>
      </div>

      {zipError && (
        <p role="alert" className="mt-4 text-sm font-medium text-red-700">
          {zipError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
        <p className="text-sm text-slate-700">
          <span className="font-mono font-semibold tabular-nums text-emerald-700">
            {passedCount}/{results.length}
          </span>{' '}
          automated checks passing
          <span className="mx-2 text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="text-xs text-slate-500">Last run at {lastRunAt}</span>
        </p>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Test case
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Actual result
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {results.map((tc) => (
                <tr key={tc.id} className="align-top hover:bg-slate-50/60">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {tc.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-900">{tc.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {tc.category} · {tc.inputSummary}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-700">
                    {tc.actual}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold">
                    {tc.passed ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        PASS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-red-700">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        FAIL
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Saved demonstration bookings
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Stored locally in your browser so submissions persist across page
              reloads.
            </p>
          </div>
          {savedBookings.length > 0 && (
            <button
              type="button"
              onClick={onClearBookings}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear history
            </button>
          )}
        </div>

        {savedBookings.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No demonstration bookings saved yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Submit a valid reservation from the Book Service page to record it
              here.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-600">
                      Reference
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                      Customer
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                      Service
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-600">
                      Slot
                    </th>
                    <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold text-slate-600">
                      Fee
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {savedBookings.map((booking) => (
                    <tr key={booking.reference} className="hover:bg-slate-50/60">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-slate-900 tabular-nums">
                        {booking.reference}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">
                          {booking.customerName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {booking.email} · {booking.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        <p className="font-medium text-slate-900">
                          {booking.serviceName}
                        </p>
                        <p className="font-mono text-xs text-slate-500 tabular-nums">
                          {booking.serviceId} · {formatDuration(booking.durationMin)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-emerald-700 tabular-nums">
                        {booking.slotLabel}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(booking.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
