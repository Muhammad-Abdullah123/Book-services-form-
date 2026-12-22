import { AlertTriangle, CheckCircle2, Download, RotateCcw, Upload } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import {
  DATASETS,
  DatasetInfo,
  PRACTICE_DATA_CSV,
} from '../data/csvDatasets';
import { triggerTextDownload } from '../utils/booking';
import {
  REQUIRED_CSV_COLUMNS,
  ServiceRecord,
  formatCurrency,
  formatDuration,
  parseGenericCsv,
  parseServicesCsv,
  toSafeCsv,
} from '../utils/csvParser';

interface ServicesViewProps {
  activeServices: ServiceRecord[];
  activeCsvText: string;
  activeCsvWarnings: string[];
  activeCsvLabel: string;
  onImportCsv: (csvText: string, fileName: string) => void;
  onResetCsv: () => void;
  onSelectServiceToBook: () => void;
}

export function ServicesView({
  activeServices,
  activeCsvText,
  activeCsvWarnings,
  activeCsvLabel,
  onImportCsv,
  onResetCsv,
  onSelectServiceToBook,
}: ServicesViewProps) {
  const [selectedDatasetId, setSelectedDatasetId] =
    useState<DatasetInfo['id']>('working');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedDataset =
    DATASETS.find((item) => item.id === selectedDatasetId) ?? DATASETS[0];

  const isCustomWorking =
    selectedDatasetId === 'working' && activeCsvText !== PRACTICE_DATA_CSV;

  const previewCsvText =
    selectedDatasetId === 'working' ? activeCsvText : selectedDataset.csv;

  const genericTable = parseGenericCsv(previewCsvText);
  const schemaCheck = parseServicesCsv(activeCsvText);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setUploadError('Please select a valid .csv file.');
      return;
    }

    if (file.size > 1024 * 1024) {
      setUploadError('CSV file must be smaller than 1 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseServicesCsv(content);
      if (parsed.missingColumns.length > 0) {
        setUploadError(
          `CSV rejected: missing required columns (${parsed.missingColumns.join(', ')}).`,
        );
        return;
      }
      if (parsed.rows.length === 0) {
        setUploadError('CSV rejected: no data rows found.');
        return;
      }
      setUploadError(null);
      setSelectedDatasetId('working');
      onImportCsv(content, file.name);
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected file.');
    };
    reader.readAsText(file);
  };

  const handleDownloadActive = () => {
    const safeCsv = toSafeCsv(
      [...REQUIRED_CSV_COLUMNS],
      activeServices.map((row) => [
        row.service_id,
        row.name,
        row.duration_min ?? '',
        row.price ?? '',
        row.available_slot,
      ]),
    );
    const filename =
      selectedDatasetId === 'original'
        ? 'practice-data.csv'
        : selectedDatasetId === 'synthetic'
          ? 'sample-booking-data.csv'
          : 'services-working.csv';
    triggerTextDownload(
      filename,
      selectedDatasetId === 'working' ? safeCsv : selectedDataset.csv,
      'text/csv;charset=utf-8',
    );
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-slate-500">
            CSV data workflow · Exact five-column schema
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Service datasets
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            The original baseline CSV remains unmodified. The booking form reads
            from the separate working copy, preserving missing values without
            silent replacement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Import custom practice CSV file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleDownloadActive}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download CSV
          </button>
          {isCustomWorking && (
            <button
              type="button"
              onClick={onResetCsv}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset baseline
            </button>
          )}
        </div>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
            aria-hidden="true"
          />
          <span>{uploadError}</span>
        </div>
      )}

      {activeCsvWarnings.length > 0 && (
        <div
          role="status"
          className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <p className="font-semibold">Data quality notices</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-amber-800">
            {activeCsvWarnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="CSV dataset selector"
          className="inline-flex rounded-lg bg-slate-100 p-1"
        >
          {DATASETS.map((dataset) => {
            const active = selectedDatasetId === dataset.id;
            return (
              <button
                key={dataset.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedDatasetId(dataset.id)}
                className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {dataset.title}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-xs text-slate-500">
          {selectedDatasetId === 'working' && isCustomWorking
            ? `Active file: ${activeCsvLabel}`
            : selectedDataset.path}
        </p>
      </div>

      <p className="mt-4 max-w-3xl text-sm text-slate-600">
        {selectedDataset.description}
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                {genericTable.headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 text-left font-mono text-xs font-semibold text-slate-600"
                  >
                    {header}
                  </th>
                ))}
                {selectedDatasetId !== 'synthetic' && (
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-600"
                  >
                    Slot status
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {selectedDatasetId === 'synthetic'
                ? genericTable.rows.map((row, rowIndex) => (
                    <tr key={`syn-${rowIndex}`} className="hover:bg-slate-50/70">
                      {row.map((cell, cellIndex) => (
                        <td
                          key={`cell-${rowIndex}-${cellIndex}`}
                          className={`px-4 py-3 align-top ${
                            cellIndex === 0
                              ? 'font-mono text-xs font-medium text-slate-900'
                              : 'text-slate-700'
                          }`}
                        >
                          {cell || <span className="text-slate-400">Blank</span>}
                        </td>
                      ))}
                    </tr>
                  ))
                : (selectedDatasetId === 'working'
                    ? activeServices
                    : parseServicesCsv(selectedDataset.csv).rows
                  ).map((service) => {
                    const anyOpen = service.slots.some((slot) => slot.available);
                    return (
                      <tr
                        key={`${selectedDatasetId}-${service.service_id}-${service.rawRowNumber}`}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-slate-900 tabular-nums">
                          {service.service_id}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-900">
                          {service.name || (
                            <span className="text-amber-700">Missing name</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                          {formatDuration(service.duration_min)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-slate-900 tabular-nums">
                          {formatCurrency(service.price)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                          {service.available_slot || (
                            <span className="text-amber-700">Missing slot</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium">
                          {anyOpen ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Available
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-red-700">
                              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                              Unavailable
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Schema verification
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Required fields checked on every dataset load:
          </p>
          <ul className="mt-4 divide-y divide-slate-200 text-sm">
            {REQUIRED_CSV_COLUMNS.map((col) => {
              const present = schemaCheck.headers.includes(col);
              return (
                <li key={col} className="flex items-center justify-between py-2.5">
                  <span className="font-mono text-xs text-slate-800">{col}</span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      present ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {present ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Preserved
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        Missing
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Data integrity note
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Because no external <span className="font-mono text-xs">practice-data.csv</span>{' '}
              was attached in this workspace, a clean synthetic starter dataset
              is stored at{' '}
              <span className="font-mono text-xs">data/original/practice-data.csv</span>.
              Use <strong className="font-semibold text-slate-900">Import CSV</strong>{' '}
              above to load your official file directly in the browser without
              changing source code.
            </p>
          </div>
          <button
            type="button"
            onClick={onSelectServiceToBook}
            className="mt-6 self-start text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline cursor-pointer"
          >
            Return to booking form
          </button>
        </div>
      </div>
    </section>
  );
}
