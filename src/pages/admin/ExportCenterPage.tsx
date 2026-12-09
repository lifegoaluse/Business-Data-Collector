import React, { useState } from 'react';
import { Download, FileJson, FileSpreadsheet, FileText, FolderArchive } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  downloadBlob,
  exportSubmissionCSV,
  exportSubmissionExcel,
  exportSubmissionJSON,
  exportSubmissionPDF,
  exportSubmissionZIP,
} from '@/engines/exportEngine';

export const ExportCenterPage: React.FC = () => {
  const { submissions, forms, companies, mappingProfiles } = useApp();
  const [selectedSubId, setSelectedSubId] = useState(submissions[0]?.id || '');
  const [selectedProfileId, setSelectedProfileId] = useState(mappingProfiles[0]?.id || '');
  const [busy, setBusy] = useState(false);

  const submission = submissions.find((s) => s.id === selectedSubId);
  const form = forms.find((f) => f.id === submission?.formId);
  const company = companies.find((c) => c.id === submission?.companyId);
  const profile = mappingProfiles.find((p) => p.id === selectedProfileId);

  const handleJSON = (mode: 'raw' | 'approved' | 'mapped') => {
    if (!submission) return;
    const json = exportSubmissionJSON(submission, mode, profile);
    downloadBlob(
      new Blob([json], { type: 'application/json' }),
      `${submission.referenceNumber}-${mode}.json`
    );
  };

  const handleExcel = () => {
    if (!submission || !form) return;
    const blob = exportSubmissionExcel(form, submission, company);
    downloadBlob(blob, `${submission.referenceNumber}.xlsx`);
  };

  const handleCSV = () => {
    if (!submission || !form) return;
    const csv = exportSubmissionCSV(form, submission);
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${submission.referenceNumber}.csv`);
  };

  const handlePDF = () => {
    if (!submission || !form) return;
    const blob = exportSubmissionPDF(form, submission, company);
    downloadBlob(blob, `${submission.referenceNumber}.pdf`);
  };

  const handleZIP = async () => {
    if (!submission || !form) return;
    setBusy(true);
    try {
      const blob = await exportSubmissionZIP(form, submission, company, profile);
      downloadBlob(blob, `${submission.referenceNumber}-package.zip`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Export Center</h1>
        <p className="text-sm text-slate-500">
          Export structured JSON, CMS-mapped JSON, Excel workbooks, CSV, PDF reports, and folder-wise ZIP packages.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Select Submission</label>
          <select
            value={selectedSubId}
            onChange={(e) => setSelectedSubId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {submissions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.referenceNumber} — {s.respondentName} ({s.status})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Mapping Profile (for CMS JSON)</label>
          <select
            value={selectedProfileId}
            onChange={(e) => setSelectedProfileId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {mappingProfiles.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <FileJson className="h-6 w-6 text-blue-600" />
          <h3 className="mt-2 font-semibold">JSON Exports</h3>
          <p className="mt-1 text-xs text-slate-500">Raw, Approved-only, or CMS-mapped JSON.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => handleJSON('raw')} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700">
              Raw JSON
            </button>
            <button onClick={() => handleJSON('approved')} className="rounded-md border px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700">
              Approved JSON
            </button>
            <button onClick={() => handleJSON('mapped')} className="rounded-md bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800">
              CMS Mapped JSON
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <FileSpreadsheet className="h-6 w-6 text-emerald-600" />
          <h3 className="mt-2 font-semibold">Excel & CSV</h3>
          <p className="mt-1 text-xs text-slate-500">Multi-sheet workbook & flat CSV with formula-injection protection.</p>
          <div className="mt-4 flex gap-2">
            <button onClick={handleExcel} className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">
              <Download className="h-3.5 w-3.5" /> Excel (.xlsx)
            </button>
            <button onClick={handleCSV} className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700">
              CSV
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <FileText className="h-6 w-6 text-red-600" />
          <h3 className="mt-2 font-semibold">PDF Report</h3>
          <p className="mt-1 text-xs text-slate-500">Formatted company profile & submission summary.</p>
          <button onClick={handlePDF} className="mt-4 inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700">
            <Download className="h-3.5 w-3.5" /> Download PDF
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <FolderArchive className="h-6 w-6 text-purple-600" />
              <div>
                <h3 className="font-semibold">Complete Folder-Wise ZIP Package</h3>
                <p className="text-xs text-slate-500">
                  Includes section folders, JSON, CMS mapped JSON, Excel, PDF, file manifest, and README.
                </p>
              </div>
            </div>
            <button
              disabled={busy}
              onClick={handleZIP}
              className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-4 py-2 text-xs font-medium text-white hover:bg-purple-800 disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> {busy ? 'Generating ZIP...' : 'Download ZIP Package'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
