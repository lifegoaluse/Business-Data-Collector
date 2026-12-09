import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { analyzeMissingInformation } from '@/engines/missingInfoEngine';

export const MissingInfoPage: React.FC = () => {
  const { submissions, forms } = useApp();
  const [selectedSubId, setSelectedSubId] = useState(submissions[0]?.id || '');

  const submission = submissions.find((s) => s.id === selectedSubId);
  const form = forms.find((f) => f.id === submission?.formId);
  const missingItems = submission && form ? analyzeMissingInformation(form, submission) : [];

  const severityColors: Record<string, string> = {
    critical: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    important: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
    recommended: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    optional: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Missing Information Engine</h1>
          <p className="text-sm text-slate-500">Rule-based detection of missing required, recommended, and document fields.</p>
        </div>
        <select
          value={selectedSubId}
          onChange={(e) => setSelectedSubId(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          {submissions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.referenceNumber} — {s.respondentName}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {missingItems.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-4 w-4 text-amber-600" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{item.fieldLabel}</div>
                <div className="text-xs text-slate-500">
                  {item.sectionTitle} • {item.reason}
                </div>
              </div>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${severityColors[item.severity]}`}>
              {item.severity}
            </span>
          </div>
        ))}
        {missingItems.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            No missing information detected for this submission.
          </div>
        )}
      </div>
    </div>
  );
};
