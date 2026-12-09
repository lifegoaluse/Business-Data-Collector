import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Check, CheckCircle2, Download, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  downloadBlob,
  exportSubmissionExcel,
  exportSubmissionJSON,
  exportSubmissionPDF,
} from '@/engines/exportEngine';

export const ReviewPage: React.FC = () => {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const {
    submissions,
    forms,
    companies,
    updateFieldReview,
    updateSubmissionStatus,
    createCorrectionRequest,
  } = useApp();

  const sortedSubmissions = [...submissions].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  const submission =
    submissions.find((s) => s.id === submissionId) || sortedSubmissions[0];
  const form = forms.find((f) => f.id === submission?.formId);
  const company = companies.find((c) => c.id === submission?.companyId);
  const [selectedForCorrection, setSelectedForCorrection] = useState<string[]>([]);
  const [correctionComment, setCorrectionComment] = useState('');

  if (!submission || !form) {
    return <div className="p-6 text-sm text-slate-500">No submission selected for review.</div>;
  }

  const handleFieldDecision = (fieldId: string, status: 'approved' | 'rejected' | 'correction_required') => {
    updateFieldReview(submission.id, {
      fieldId,
      status,
      originalValue: submission.answers[fieldId],
      exportApproved: status === 'approved',
      reviewedBy: 'admin-demo',
      reviewedAt: new Date().toISOString(),
    });
  };

  const handleSendCorrection = () => {
    if (selectedForCorrection.length === 0) return;
    createCorrectionRequest(submission.id, {
      submissionId: submission.id,
      requestedFieldIds: selectedForCorrection,
      adminComments: correctionComment || 'Please review and update the highlighted fields.',
      createdBy: 'admin-demo',
    });
    setSelectedForCorrection([]);
    setCorrectionComment('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Review: {submission.referenceNumber}
            </h1>
            <StatusBadge status={submission.status} />
          </div>
          <p className="text-sm text-slate-500">
            {form.title} • Respondent: {submission.respondentName || 'Unknown'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={submission.id}
            onChange={(e) => navigate(`/admin/review/${e.target.value}`)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
          >
            {sortedSubmissions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.referenceNumber} — {s.respondentName || 'Respondent'} ({s.status})
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              const json = exportSubmissionJSON(submission, 'raw');
              downloadBlob(new Blob([json], { type: 'application/json' }), `${submission.referenceNumber}.json`);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" /> JSON
          </button>
          <button
            onClick={() => {
              const blob = exportSubmissionExcel(form, submission, company);
              downloadBlob(blob, `${submission.referenceNumber}.xlsx`);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button
            onClick={() => {
              const blob = exportSubmissionPDF(form, submission, company);
              downloadBlob(blob, `${submission.referenceNumber}.pdf`);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" /> PDF
          </button>
          <button
            onClick={() => updateSubmissionStatus(submission.id, 'approved')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" /> Approve Submission
          </button>
        </div>
      </div>

      {selectedForCorrection.length > 0 && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-900 dark:bg-orange-950/30">
          <div className="text-xs font-semibold text-orange-800 dark:text-orange-300">
            Request Corrections ({selectedForCorrection.length} fields selected)
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={correctionComment}
              onChange={(e) => setCorrectionComment(e.target.value)}
              placeholder="Add instructions for the respondent..."
              className="flex-1 rounded-md border border-orange-300 bg-white px-3 py-1.5 text-sm dark:border-orange-800 dark:bg-slate-900"
            />
            <button
              onClick={handleSendCorrection}
              className="rounded-md bg-orange-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-orange-700"
            >
              Send Correction Request
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {form.sections.map((sec) => {
          const secFields = form.fields.filter((f) => f.sectionId === sec.id);
          if (secFields.length === 0) return null;
          return (
            <div
              key={sec.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{sec.title}</h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {secFields.map((f) => {
                  const val = submission.answers[f.id];
                  const review = submission.reviews[f.id];
                  const isSelected = selectedForCorrection.includes(f.id);
                  return (
                    <div key={f.id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{f.label}</span>
                          {review && <StatusBadge status={review.status} />}
                        </div>
                        <div className="mt-1 text-sm text-slate-900 dark:text-white">
                          {val !== undefined && val !== '' ? (
                            typeof val === 'object' ? JSON.stringify(val) : String(val)
                          ) : (
                            <span className="italic text-slate-400">Not provided</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleFieldDecision(f.id, 'approved')}
                          className="rounded border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                          title="Approve field"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            handleFieldDecision(f.id, 'correction_required');
                            setSelectedForCorrection((prev) =>
                              prev.includes(f.id) ? prev.filter((id) => id !== f.id) : [...prev, f.id]
                            );
                          }}
                          className={`rounded border p-1.5 ${
                            isSelected
                              ? 'border-orange-500 bg-orange-100 text-orange-800'
                              : 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                          }`}
                          title="Request correction"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleFieldDecision(f.id, 'rejected')}
                          className="rounded border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                          title="Reject field"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
