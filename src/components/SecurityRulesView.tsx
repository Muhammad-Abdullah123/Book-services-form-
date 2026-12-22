import { AlertCircle, CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import {
  CI_CD_WORKFLOW_YML,
  DOCUMENTATION_FILES,
} from '../data/projectPackage';
import { inspectSecurity, sanitizeCsvCell } from '../utils/security';

const SAMPLE_PAYLOADS = [
  { label: 'Valid name', value: "Clara O'Connor" },
  { label: 'XSS script tag', value: '<script>alert(1)</script>' },
  { label: 'SQL injection', value: "Eve' OR '1'='1; --" },
  { label: 'CSV formula', value: '=CMD|calc.exe' },
];

const VALIDATION_SPEC = [
  {
    field: 'Full name',
    required: 'Yes',
    rule: '2–80 characters; Unicode letters, spaces, apostrophes, periods, hyphens. Rejects HTML/SQL syntax.',
    guidance: 'Remove numbers or markup symbols and enter plain letters.',
  },
  {
    field: 'Email address',
    required: 'Yes',
    rule: 'RFC-style local@domain.tld, no consecutive dots, max 120 characters.',
    guidance: 'Include one "@" symbol and a valid domain extension (name@example.com).',
  },
  {
    field: 'Phone number',
    required: 'Yes',
    rule: 'Digits, spaces, hyphens, parentheses, optional leading "+"; 7–15 digits total.',
    guidance: 'Displays current digit count and prompts adding missing area or country code digits.',
  },
  {
    field: 'Service selection',
    required: 'Yes',
    rule: 'Must match an active service_id loaded from the working CSV dataset.',
    guidance: 'Choose a listed service to populate duration, price, and time slots.',
  },
  {
    field: 'Booking slot',
    required: 'Yes',
    rule: 'Must belong to the chosen service and cannot be marked unavailable or booked.',
    guidance: 'Switch to an open slot or choose another available service.',
  },
];

export function SecurityRulesView() {
  const [probe, setProbe] = useState('<script>alert(1)</script>');
  const [activeDocId, setActiveDocId] = useState(DOCUMENTATION_FILES[0].id);

  const checkResult = inspectSecurity(probe);
  const csvSafeOutput = sanitizeCsvCell(probe);
  const activeDoc =
    DOCUMENTATION_FILES.find((doc) => doc.id === activeDocId) ??
    DOCUMENTATION_FILES[0];

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="max-w-2xl border-b border-slate-200 pb-6">
        <p className="text-sm font-medium text-slate-500">
          Security compliance, validation rules & documentation
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Security & validation rules
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Review every field validation rule, test how suspicious inputs are
          blocked and escaped, and inspect the generated internship
          documentation and CI/CD pipeline.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Field validation specification
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600">
                    Field
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600">
                    Rule
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600">
                    Recovery instruction
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {VALIDATION_SPEC.map((item) => (
                  <tr key={item.field} className="align-top">
                    <td className="whitespace-nowrap px-5 py-3.5 font-medium text-slate-900">
                      {item.field}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{item.rule}</td>
                    <td className="px-5 py-3.5 text-slate-600">{item.guidance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Sanitization tester
            </h2>
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter text or pick a sample payload to inspect live XSS, SQL
            injection, HTML-escaping, and CSV-formula handling.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {SAMPLE_PAYLOADS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => setProbe(sample.value)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <label
              htmlFor="sanitization-probe"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Test input string
            </label>
            <input
              id="sanitization-probe"
              type="text"
              value={probe}
              onChange={(e) => setProbe(e.target.value)}
              className="block min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div
            className={`mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs ${
              checkResult.safe
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {checkResult.safe ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <div>
              <p className="font-semibold">
                {checkResult.safe
                  ? 'Accepted as plain text'
                  : 'Blocked by security validation'}
              </p>
              {checkResult.reasons.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {checkResult.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <dl className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-xs">
            <div>
              <dt className="font-medium text-slate-500">Escaped HTML output</dt>
              <dd className="mt-1 break-all rounded bg-slate-50 px-2.5 py-2 font-mono text-slate-800">
                {checkResult.escapedHtml || '—'}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">CSV export safe cell</dt>
              <dd className="mt-1 break-all rounded bg-slate-50 px-2.5 py-2 font-mono text-slate-800">
                {csvSafeOutput || '—'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-10 rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Project documentation
          </h2>
          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {DOCUMENTATION_FILES.map((doc) => {
              const active = doc.id === activeDocId;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveDocId(doc.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {doc.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="p-6">
          <p className="mb-3 font-mono text-xs text-slate-500">{activeDoc.path}</p>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
            {activeDoc.content}
          </pre>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Automated CI/CD deployment pipeline
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              .github/workflows/ci-cd.yml · Lint, unit tests, CSV check, security
              audit, build & Pages deploy
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <AlertCircle className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            Included in ZIP
          </span>
        </div>
        <div className="p-6">
          <pre className="max-h-80 overflow-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
            {CI_CD_WORKFLOW_YML}
          </pre>
        </div>
      </div>
    </section>
  );
}
