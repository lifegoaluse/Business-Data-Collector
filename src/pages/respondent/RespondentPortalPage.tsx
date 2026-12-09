import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileUp,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  FieldResponseState,
  FormField,
  Submission,
  UploadedFileMeta,
} from '@/types/domain';
import { evaluateConditionGroup } from '@/engines/conditionalLogic';
import { calculateCompletionPercentage } from '@/engines/missingInfoEngine';
import { validateFieldValue } from '@/engines/validationEngine';

export const RespondentPortalPage: React.FC = () => {
  const { slug, token } = useParams();
  const {
    forms,
    invitations,
    collectionRequests,
    companies,
    submissions,
    upsertSubmission,
    settings,
  } = useApp();

  const invitation = token
    ? invitations.find((i) => i.rawToken === token || i.id === token)
    : undefined;

  const form = useMemo(() => {
    if (invitation) {
      return forms.find((f) => f.id === invitation.formId);
    }
    if (slug) {
      return forms.find((f) => f.slug === slug && f.status === 'published');
    }
    return undefined;
  }, [forms, invitation, slug]);

  const request = invitation
    ? collectionRequests.find((r) => r.id === invitation.collectionRequestId)
    : undefined;
  const company = invitation?.companyId
    ? companies.find((c) => c.id === invitation.companyId)
    : undefined;

  const existingSub = useMemo(() => {
    if (invitation) {
      return submissions.find((s) => s.invitationId === invitation.id);
    }
    return undefined;
  }, [submissions, invitation]);

  const [started, setStarted] = useState(Boolean(existingSub));
  const [stepIdx, setStepIdx] = useState(0);
  const [isReviewStep, setIsReviewStep] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(
    existingSub?.status === 'submitted' ? existingSub.referenceNumber : null
  );

  const [answers, setAnswers] = useState<Record<string, unknown>>(
    existingSub?.answers || request?.prefilledData || {}
  );
  const [responseStates, setResponseStates] = useState<Record<string, FieldResponseState>>(
    existingSub?.responseStates || {}
  );
  const [files, setFiles] = useState<UploadedFileMeta[]>(existingSub?.files || []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>(existingSub?.lastSavedAt);
  const [subId] = useState(() => existingSub?.id || `sub-${Date.now()}`);
  const [refNum] = useState(
    () => existingSub?.referenceNumber || `BDC-2026-${Math.floor(1000 + Math.random() * 9000)}`
  );

  if (invitation?.status === 'revoked') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
        <div className="max-w-md rounded-xl border border-red-200 bg-white p-6 text-center dark:border-red-900 dark:bg-slate-900">
          <AlertCircle className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 text-lg font-bold">Invitation Revoked</h1>
          <p className="mt-1 text-sm text-slate-500">
            This form link is no longer active. Please contact the administrator for a new invitation.
          </p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
          <AlertCircle className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-3 text-lg font-bold">Form Not Found</h1>
          <p className="mt-1 text-sm text-slate-500">
            The requested form does not exist or is not currently published.
          </p>
        </div>
      </div>
    );
  }

  const visibleSections = form.sections.filter((s) =>
    evaluateConditionGroup(s.visibilityCondition, answers)
  );
  const currentSection = visibleSections[stepIdx];
  const fileFieldIds = new Set(files.map((f) => f.fieldId));
  const completionPct = calculateCompletionPercentage(form, answers, responseStates, fileFieldIds);

  const persistDraft = (finalSubmit = false) => {
    setSaveStatus('saving');
    const now = new Date().toISOString();
    const sub: Submission = {
      id: subId,
      referenceNumber: refNum,
      workspaceId: form.workspaceId,
      collectionRequestId: request?.id,
      invitationId: invitation?.id,
      companyId: company?.id,
      formId: form.id,
      formVersion: form.version,
      respondentName: invitation?.respondentName || existingSub?.respondentName || 'Respondent',
      respondentEmail: invitation?.respondentEmail || existingSub?.respondentEmail,
      status: finalSubmit ? 'submitted' : 'in_progress',
      completionPercentage: completionPct,
      answers,
      responseStates,
      files,
      reviews: existingSub?.reviews || {},
      correctionRequests: existingSub?.correctionRequests || [],
      lastSavedAt: now,
      submittedAt: finalSubmit ? now : existingSub?.submittedAt,
      createdAt: existingSub?.createdAt || now,
      updatedAt: now,
    };
    upsertSubmission(sub);
    setLastSavedAt(now);
    setSaveStatus('saved');
    if (finalSubmit) {
      setSubmittedRef(refNum);
    }
  };

  // Auto-save debounce
  useEffect(() => {
    if (!started || submittedRef) return;
    const timer = setTimeout(() => {
      persistDraft(false);
    }, 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, responseStates, files, started]);

  const handleFileUpload = (field: FormField, fileList: FileList | null) => {
    if (!fileList) return;
    const newFiles: UploadedFileMeta[] = Array.from(fileList).map((f) => ({
      id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      submissionId: subId,
      fieldId: field.id,
      fileName: f.name,
      originalName: f.name,
      mimeType: f.type || 'application/octet-stream',
      sizeBytes: f.size,
      storagePath: `workspaces/${form.workspaceId}/submissions/${subId}/${f.name}`,
      isPublicApproved: false,
      uploadedAt: new Date().toISOString(),
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const validateCurrentSection = (): boolean => {
    if (!currentSection) return true;
    const secFields = form.fields.filter(
      (f) => f.sectionId === currentSection.id && evaluateConditionGroup(f.visibilityCondition, answers)
    );
    const newErrors: Record<string, string> = {};
    for (const f of secFields) {
      const state = responseStates[f.id] ?? 'answered';
      if (state !== 'answered') continue;
      const isReq = Boolean(
        f.required || (f.requiredCondition && evaluateConditionGroup(f.requiredCondition, answers))
      );
      const err = validateFieldValue(f, answers[f.id], isReq);
      if (err) newErrors[f.id] = err;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  if (submittedRef) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
        <div className="max-w-lg rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm dark:border-emerald-900 dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Submission Received</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Thank you for completing <strong>{form.title}</strong>. Your information has been securely recorded.
          </p>
          <div className="mt-5 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
            <div className="text-xs text-slate-500">Reference Number</div>
            <div className="text-lg font-bold text-blue-700 dark:text-blue-400">{submittedRef}</div>
          </div>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
        <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            <ShieldCheck className="h-4 w-4" /> {settings.appName}
          </div>
          <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            {request?.title || form.title}
          </h1>
          {company && <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">{company.name}</p>}
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            {request?.instructions || form.description || 'Please complete the following sections. You can save your progress and resume anytime.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Est. {form.estimatedMinutes || 15} mins
            </span>
            <span>{visibleSections.length} sections</span>
          </div>
          <button
            onClick={() => setStarted(true)}
            className="mt-6 w-full rounded-xl bg-blue-700 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Start Form
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16 dark:bg-slate-950">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="truncate">
            <h1 className="truncate text-sm font-bold text-slate-900 dark:text-white">{form.title}</h1>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{completionPct}% complete</span>
              {saveStatus === 'saving' && <span>• Saving...</span>}
              {saveStatus === 'saved' && lastSavedAt && (
                <span>• Saved {new Date(lastSavedAt).toLocaleTimeString()}</span>
              )}
            </div>
          </div>
          <button
            onClick={() => persistDraft(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
        </div>
        <div className="mx-auto mt-2 h-1.5 max-w-3xl overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full bg-blue-700 transition-all" style={{ width: `${completionPct}%` }} />
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-5xl px-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Desktop Section Stepper Sidebar */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Form Sections ({visibleSections.length})
              </div>
              <div className="max-h-[70vh] space-y-1 overflow-y-auto pr-1">
                {visibleSections.map((sec, idx) => {
                  const isActive = !isReviewStep && idx === stepIdx;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        setIsReviewStep(false);
                        setStepIdx(idx);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-blue-700 text-white'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate">{sec.title.replace(/^\d+\.\s*/, '')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Form Card */}
          <div className="lg:col-span-8">
            {/* Mobile Section Quick-Jump */}
            <div className="mb-4 lg:hidden">
              <select
                value={isReviewStep ? 'review' : stepIdx}
                onChange={(e) => {
                  if (e.target.value === 'review') {
                    setIsReviewStep(true);
                  } else {
                    setIsReviewStep(false);
                    setStepIdx(Number(e.target.value));
                  }
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                {visibleSections.map((sec, idx) => (
                  <option key={sec.id} value={idx}>
                    Section {idx + 1}: {sec.title.replace(/^\d+\.\s*/, '')}
                  </option>
                ))}
                <option value="review">Review & Submit</option>
              </select>
            </div>

        {!isReviewStep && currentSection ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-6">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Section {stepIdx + 1} of {visibleSections.length}
              </div>
              <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{currentSection.title}</h2>
              {currentSection.description && (
                <p className="mt-1 text-sm text-slate-500">{currentSection.description}</p>
              )}
            </div>

            <div className="space-y-5">
              {form.fields
                .filter(
                  (f) =>
                    f.sectionId === currentSection.id &&
                    evaluateConditionGroup(f.visibilityCondition, answers)
                )
                .map((field) => {
                  const val = answers[field.id];
                  const state = responseStates[field.id] ?? 'answered';
                  const isMedia = [
                    'single_image',
                    'multi_image',
                    'document_upload',
                    'multi_document',
                    'video_upload',
                    'audio_upload',
                    'logo_upload',
                  ].includes(field.type);

                  return (
                    <div key={field.id} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {field.label}
                          {field.required && <span className="ml-1 text-red-500">*</span>}
                        </label>
                        <select
                          value={state}
                          onChange={(e) =>
                            setResponseStates((prev) => ({
                              ...prev,
                              [field.id]: e.target.value as FieldResponseState,
                            }))
                          }
                          className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          <option value="answered">Provide Answer</option>
                          <option value="not_applicable">Not Applicable</option>
                          <option value="unavailable">Information Unavailable</option>
                          <option value="will_provide_later">Will Provide Later</option>
                          <option value="confidential_contact_admin">Confidential — Contact Admin</option>
                        </select>
                      </div>

                      {state === 'answered' && (
                        <>
                          {field.type === 'long_text' || field.type === 'registered_address' || field.type === 'business_address' ? (
                            <textarea
                              rows={3}
                              value={String(val ?? '')}
                              placeholder={field.placeholder}
                              onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.value }))}
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                          ) : field.type === 'dropdown' ? (
                            <select
                              value={String(val ?? '')}
                              onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.value }))}
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            >
                              <option value="">Select...</option>
                              {field.options?.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                              ))}
                            </select>
                          ) : field.type === 'yes_no' ? (
                            <div className="flex gap-3">
                              {['yes', 'no'].map((opt) => (
                                <label key={opt} className="inline-flex items-center gap-1.5 text-sm capitalize">
                                  <input
                                    type="radio"
                                    name={field.id}
                                    checked={val === opt}
                                    onChange={() => setAnswers((p) => ({ ...p, [field.id]: opt }))}
                                  />
                                  {opt}
                                </label>
                              ))}
                            </div>
                          ) : field.type === 'consent_checkbox' ? (
                            <label className="flex items-start gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={Boolean(val)}
                                onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.checked }))}
                                className="mt-1"
                              />
                              <span>I confirm and agree</span>
                            </label>
                          ) : field.type === 'repeatable_group' && field.subFields ? (
                            <div className="space-y-3">
                              {(Array.isArray(val) ? (val as Record<string, unknown>[]) : []).map((row, rowIdx) => (
                                <div
                                  key={rowIdx}
                                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60"
                                >
                                  <div className="mb-2 flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                      Item #{rowIdx + 1}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const arr = Array.isArray(val) ? [...(val as Record<string, unknown>[])] : [];
                                        arr.splice(rowIdx, 1);
                                        setAnswers((p) => ({ ...p, [field.id]: arr }));
                                      }}
                                      className="text-xs font-medium text-red-600 hover:underline"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {field.subFields!.map((sf) => (
                                      <div key={sf.id} className={sf.type === 'long_text' ? 'sm:col-span-2' : ''}>
                                        <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                          {sf.label}
                                          {sf.required && <span className="ml-0.5 text-red-500">*</span>}
                                        </label>
                                        {sf.type === 'long_text' ? (
                                          <textarea
                                            rows={2}
                                            value={String(row[sf.name] ?? '')}
                                            placeholder={sf.placeholder}
                                            onChange={(e) => {
                                              const arr = Array.isArray(val) ? [...(val as Record<string, unknown>[])] : [];
                                              arr[rowIdx] = { ...arr[rowIdx], [sf.name]: e.target.value };
                                              setAnswers((p) => ({ ...p, [field.id]: arr }));
                                            }}
                                            className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-900"
                                          />
                                        ) : (
                                          <input
                                            type={sf.type === 'number' ? 'number' : 'text'}
                                            value={String(row[sf.name] ?? '')}
                                            placeholder={sf.placeholder}
                                            onChange={(e) => {
                                              const arr = Array.isArray(val) ? [...(val as Record<string, unknown>[])] : [];
                                              arr[rowIdx] = { ...arr[rowIdx], [sf.name]: e.target.value };
                                              setAnswers((p) => ({ ...p, [field.id]: arr }));
                                            }}
                                            className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-900"
                                          />
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  const arr = Array.isArray(val) ? [...(val as Record<string, unknown>[])] : [];
                                  arr.push({});
                                  setAnswers((p) => ({ ...p, [field.id]: arr }));
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-dashed border-blue-400 bg-blue-50/50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:bg-blue-950/30 dark:text-blue-300"
                              >
                                + Add {field.label.replace(/List|Entries|Records/gi, '').trim()}
                              </button>
                            </div>
                          ) : isMedia ? (
                            <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center dark:border-slate-700">
                              <FileUp className="mx-auto h-6 w-6 text-slate-400" />
                              <input
                                type="file"
                                multiple={field.type.startsWith('multi')}
                                onChange={(e) => handleFileUpload(field, e.target.files)}
                                className="mt-2 block w-full text-xs text-slate-500"
                              />
                              {files
                                .filter((f) => f.fieldId === field.id)
                                .map((f) => (
                                  <div key={f.id} className="mt-1 text-xs text-emerald-600">
                                    ✓ {f.fileName} ({Math.round(f.sizeBytes / 1024)} KB)
                                  </div>
                                ))}
                            </div>
                          ) : (
                            <input
                              type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : field.type === 'color_picker' ? 'color' : 'text'}
                              value={String(val ?? '')}
                              placeholder={field.placeholder}
                              onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.value }))}
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                          )}
                        </>
                      )}

                      {errors[field.id] && (
                        <p className="text-xs text-red-600">{errors[field.id]}</p>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium disabled:opacity-40 dark:border-slate-700"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              {stepIdx < visibleSections.length - 1 ? (
                <button
                  onClick={() => {
                    if (validateCurrentSection()) setStepIdx((i) => i + 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (validateCurrentSection()) setIsReviewStep(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  Review & Submit
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-bold">Review Your Submission</h2>
            <p className="mt-1 text-sm text-slate-500">
              Please verify your answers before final submission. Completion: {completionPct}%.
            </p>
            <div className="mt-6 flex items-center justify-between">
              <button
                onClick={() => setIsReviewStep(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
              >
                Back to Form
              </button>
              <button
                onClick={() => persistDraft(true)}
                className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Confirm & Submit
              </button>
            </div>
          </div>
        )}
          </div>
        </div>
      </main>
    </div>
  );
};
