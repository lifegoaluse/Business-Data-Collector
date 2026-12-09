import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  FileUp,
  MoreVertical,
  Save,
} from 'lucide-react';
import { LuxuryBackground } from '@/components/luxury/LuxuryBackground';
import { LuxuryWelcomeCard } from '@/components/luxury/LuxuryWelcomeCard';
import { LuxuryThankYou } from '@/components/luxury/LuxuryThankYou';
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
  const [openStatusMenuId, setOpenStatusMenuId] = useState<string | null>(null);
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
      <LuxuryBackground>
        <LuxuryThankYou referenceNumber={submittedRef} submittedAt={lastSavedAt} />
      </LuxuryBackground>
    );
  }

  if (!started) {
    return (
      <LuxuryBackground>
        <LuxuryWelcomeCard
          appName={settings.appName}
          title={request?.title || form.title}
          companyName={company?.name}
          description={request?.instructions || form.description}
          estimatedMinutes={form.estimatedMinutes || 25}
          sectionCount={visibleSections.length}
          onStart={() => setStarted(true)}
        />
      </LuxuryBackground>
    );
  }

  return (
    <div className="min-h-screen bg-[#080B12] pb-24 text-[#F4F4F5] lg:pb-16">
      {/* Compact Mobile-First Header */}
      <header className="sticky top-0 z-20 border-b border-[#303642] bg-[#080B12]/90 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
              Business Data Collector
            </div>
            <h1 className="font-luxury-serif truncate text-base font-bold text-[#F4F4F5] sm:text-lg">
              <span className="sm:hidden">Company Profile</span>
              <span className="hidden sm:inline">{form.title}</span>
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <span className="text-xs font-semibold text-[#E5C875]">
              {completionPct}%
              {saveStatus === 'saved' && lastSavedAt && (
                <span className="ml-1.5 hidden text-[11px] font-normal text-[#9CA3AF] sm:inline">
                  • Saved
                </span>
              )}
            </span>
            <button
              onClick={() => persistDraft(false)}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#303642] bg-[#141820] px-3 py-1.5 text-xs font-medium text-[#E5C875] transition hover:border-[#D4AF37]"
            >
              <Save className="h-3.5 w-3.5" /> Save
            </button>
          </div>
        </div>
        <div className="mx-auto mt-2 h-[3px] max-w-5xl overflow-hidden rounded-full bg-[#191E28]">
          <div
            className="h-full bg-gradient-to-r from-[#D4AF37] to-[#E5C875] transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </header>

      <main className="mx-auto mt-5 max-w-5xl px-3 sm:px-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Desktop Section Stepper Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-[#343B47] bg-[#11151D] p-4 shadow-lg">
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E4C478]">
                Form Sections ({visibleSections.length})
              </div>
              <div className="luxury-scrollbar max-h-[70vh] space-y-1 overflow-y-auto pr-1.5">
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
                          ? 'border border-amber-400/40 bg-amber-400/10 text-amber-200'
                          : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-gradient-to-r from-[#F3D38B] to-[#D4AF37] text-[#080C10]'
                            : idx < stepIdx
                            ? 'bg-[#34C78B]/20 text-[#34C78B]'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {idx < stepIdx ? <Check className="h-3 w-3" /> : idx + 1}
                      </span>
                      <span className="truncate">{sec.title.replace(/^\d+\.\s*/, '')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Form Card */}
          <div className="lg:col-span-9">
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
                className="w-full rounded-xl border border-amber-400/30 bg-slate-900 px-3 py-2.5 text-sm font-medium text-slate-100 shadow-sm"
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
          <div
            key={currentSection.id}
            className="animate-fade-slide rounded-2xl border border-[#80652E]/50 bg-[#11151D] p-4 shadow-lg sm:p-6"
          >
            <div className="mb-5 border-b border-[#343B47]/60 pb-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E4C478]">
                SECTION {String(stepIdx + 1).padStart(2, '0')} / {String(visibleSections.length).padStart(2, '0')}
              </div>
              <h2 className="font-luxury-serif mt-1.5 text-xl font-bold text-[#F5F3EF] sm:text-2xl">
                {currentSection.title.replace(/^\d+\.\s*/, '')}
              </h2>
              {currentSection.description && (
                <p className="mt-1 text-xs text-[#A6ADBB] sm:text-sm">{currentSection.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    <div
                      key={field.id}
                      className={`relative space-y-1 ${field.width === 'half' ? 'sm:col-span-1' : 'sm:col-span-2'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[13px] font-medium text-[#F4F4F5] sm:text-sm">
                          {field.label}
                          {field.required && <span className="ml-1 text-[#D4AF37]">*</span>}
                        </label>
                        <div className="relative shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenStatusMenuId((cur) => (cur === field.id ? null : field.id))
                            }
                            className="rounded-md p-1 text-[#9CA3AF] hover:bg-[#191E28] hover:text-[#E5C875]"
                            title="Answer options"
                            aria-label="Answer options"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          {openStatusMenuId === field.id && (
                            <div className="absolute right-0 top-7 z-30 w-52 rounded-xl border border-[#303642] bg-[#141820] p-1 shadow-xl">
                              {(
                                [
                                  ['answered', 'Provide Answer'],
                                  ['not_applicable', 'Not Applicable'],
                                  ['unavailable', 'Information Unavailable'],
                                  ['will_provide_later', 'Will Provide Later'],
                                  ['confidential_contact_admin', 'Confidential — Contact Admin'],
                                ] as [FieldResponseState, string][]
                              ).map(([valOpt, labelOpt]) => (
                                <button
                                  key={valOpt}
                                  type="button"
                                  onClick={() => {
                                    setResponseStates((prev) => ({ ...prev, [field.id]: valOpt }));
                                    setOpenStatusMenuId(null);
                                  }}
                                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs ${
                                    state === valOpt
                                      ? 'bg-[#D4AF37]/15 font-semibold text-[#E5C875]'
                                      : 'text-[#F4F4F5] hover:bg-[#191E28]'
                                  }`}
                                >
                                  <span>{labelOpt}</span>
                                  {state === valOpt && <Check className="h-3 w-3" />}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {state !== 'answered' && (
                        <div className="flex items-center justify-between rounded-lg border border-[#303642] bg-[#191E28] px-3 py-2 text-xs text-[#E5C875]">
                          <span>Marked as: {state.replace(/_/g, ' ')}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setResponseStates((prev) => ({ ...prev, [field.id]: 'answered' }))
                            }
                            className="underline hover:text-white"
                          >
                            Provide Answer
                          </button>
                        </div>
                      )}

                      {state === 'answered' && (
                        <>
                          {field.type === 'long_text' || field.type === 'registered_address' || field.type === 'business_address' ? (
                            <textarea
                              rows={3}
                              value={String(val ?? '')}
                              placeholder={field.placeholder}
                              onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.value }))}
                              className="min-h-[96px] w-full rounded-xl border border-[#343B47] bg-[#191F29] px-3.5 py-2.5 text-sm text-[#F5F3EF] placeholder-[#8993A3] transition focus:border-[#E4C478] focus:outline-none focus:ring-1 focus:ring-[#E4C478]/50"
                            />
                          ) : field.type === 'dropdown' ? (
                            <select
                              value={String(val ?? '')}
                              onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.value }))}
                              className="min-h-[48px] w-full rounded-xl border border-[#343B47] bg-[#191F29] px-3.5 py-2.5 text-sm text-[#F5F3EF] transition focus:border-[#E4C478] focus:outline-none focus:ring-1 focus:ring-[#E4C478]/50"
                            >
                              <option value="">Select...</option>
                              {field.options?.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                              ))}
                            </select>
                          ) : field.type === 'yes_no' ? (
                            <div className="flex gap-4 pt-1">
                              {['yes', 'no'].map((opt) => (
                                <label key={opt} className="inline-flex cursor-pointer items-center gap-2 text-sm capitalize text-[#F5F3EF]">
                                  <input
                                    type="radio"
                                    name={field.id}
                                    checked={val === opt}
                                    onChange={() => setAnswers((p) => ({ ...p, [field.id]: opt }))}
                                    className="accent-[#E4C478]"
                                  />
                                  {opt}
                                </label>
                              ))}
                            </div>
                          ) : field.type === 'consent_checkbox' ? (
                            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#F5F3EF]">
                              <input
                                type="checkbox"
                                checked={Boolean(val)}
                                onChange={(e) => setAnswers((p) => ({ ...p, [field.id]: e.target.checked }))}
                                className="mt-1 accent-[#E4C478]"
                              />
                              <span>I confirm and agree</span>
                            </label>
                          ) : field.type === 'repeatable_group' && field.subFields ? (
                            <div className="space-y-3">
                              {(Array.isArray(val) ? (val as Record<string, unknown>[]) : []).map((row, rowIdx) => (
                                <div
                                  key={rowIdx}
                                  className="rounded-xl border border-[#343B47] bg-[#10161D] p-4"
                                >
                                  <div className="mb-3 flex items-center justify-between">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-[#E4C478]">
                                      Item #{rowIdx + 1}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const arr = Array.isArray(val) ? [...(val as Record<string, unknown>[])] : [];
                                        arr.splice(rowIdx, 1);
                                        setAnswers((p) => ({ ...p, [field.id]: arr }));
                                      }}
                                      className="text-xs font-medium text-[#F87171] hover:underline"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {field.subFields!.map((sf) => (
                                      <div key={sf.id} className={sf.type === 'long_text' ? 'sm:col-span-2' : ''}>
                                        <label className="block text-xs font-medium text-[#A6ADBB]">
                                          {sf.label}
                                          {sf.required && <span className="ml-0.5 text-[#E4C478]">*</span>}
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
                                            className="mt-1 w-full rounded-lg border border-[#343B47] bg-[#191F29] px-3 py-2 text-xs text-[#F5F3EF] placeholder-[#8993A3] focus:border-[#E4C478] focus:outline-none"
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
                                            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#343B47] bg-[#191F29] px-3 py-2 text-xs text-[#F5F3EF] placeholder-[#8993A3] focus:border-[#E4C478] focus:outline-none"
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
                                className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#80652E] bg-[#191F29] px-4 py-2 text-xs font-medium text-[#E4C478] transition hover:bg-[#10161D]"
                              >
                                + Add {field.label.replace(/List|Entries|Records/gi, '').trim()}
                              </button>
                            </div>
                          ) : isMedia ? (
                            <div className="rounded-xl border border-dashed border-[#343B47] bg-[#191F29] p-5 text-center transition hover:border-[#80652E]">
                              <FileUp className="mx-auto h-6 w-6 text-[#E4C478]" />
                              <input
                                type="file"
                                multiple={field.type.startsWith('multi')}
                                onChange={(e) => handleFileUpload(field, e.target.files)}
                                className="mt-2 block w-full text-xs text-[#A6ADBB] file:mr-3 file:rounded-full file:border-0 file:bg-[#E4C478] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#090B10]"
                              />
                              {files
                                .filter((f) => f.fieldId === field.id)
                                .map((f) => (
                                  <div key={f.id} className="mt-2 text-xs text-[#4ADE80]">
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
                              className="min-h-[36px] w-full rounded-lg border border-[#343B47] bg-[#191F29] px-2.5 py-1.5 text-xs text-[#F5F3EF] placeholder-[#8993A3] transition focus:border-[#E4C478] focus:outline-none focus:ring-1 focus:ring-[#E4C478]/50 sm:text-sm"
                            />
                          )}
                        </>
                      )}

                      {errors[field.id] && (
                        <p className="text-xs text-[#F87171]">{errors[field.id]}</p>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
              <button
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-5 py-2 text-sm font-medium text-slate-300 transition hover:border-amber-400/50 hover:text-white disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              {stepIdx < visibleSections.length - 1 ? (
                <button
                  onClick={() => {
                    if (validateCurrentSection()) setStepIdx((i) => i + 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-6 py-2 text-sm font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition hover:brightness-105"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (validateCurrentSection()) setIsReviewStep(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-6 py-2 text-sm font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition hover:brightness-105"
                >
                  Review & Submit
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="animate-fade-slide rounded-2xl border border-[#80652E]/50 bg-[#11151D] p-6 shadow-lg sm:p-9">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E4C478]">
              FINAL STEP
            </div>
            <h2 className="font-luxury-serif mt-2 text-2xl font-bold text-[#F5F3EF]">
              Review Your Submission
            </h2>
            <p className="mt-2 text-sm text-[#A6ADBB]">
              Please verify your answers before final submission. Completion: <span className="font-semibold text-[#E4C478]">{completionPct}%</span>.
            </p>

            <div className="mt-6 max-h-[50vh] space-y-3 overflow-y-auto pr-1.5 luxury-scrollbar">
              {visibleSections.map((sec, idx) => {
                const secFields = form.fields.filter((f) => f.sectionId === sec.id);
                const answeredCount = secFields.filter(
                  (f) => answers[f.id] !== undefined && answers[f.id] !== ''
                ).length;
                return (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between rounded-xl border border-[#343B47] bg-[#191F29] px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-[#F5F3EF]">{sec.title}</div>
                      <div className="text-xs text-[#A6ADBB]">
                        {answeredCount} of {secFields.length} fields completed
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsReviewStep(false);
                        setStepIdx(idx);
                      }}
                      className="rounded-lg border border-[#343B47] bg-[#11151D] px-3 py-1 text-xs font-medium text-[#E4C478] transition hover:border-[#80652E]"
                    >
                      Edit
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 flex items-center justify-between border-t border-[#343B47] pt-5">
              <button
                onClick={() => setIsReviewStep(false)}
                className="rounded-full border border-[#343B47] bg-[#191F29] px-5 py-2.5 text-sm font-medium text-[#F5F3EF] transition hover:border-[#80652E]"
              >
                Back to Form
              </button>
              <button
                onClick={() => persistDraft(true)}
                className="rounded-full bg-gradient-to-r from-[#F3D38B] via-[#D4AF37] to-[#A67C32] px-7 py-2.5 text-sm font-semibold text-[#090B10] shadow-lg shadow-[#D4AF37]/20 transition hover:brightness-105"
              >
                Submit Company Profile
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
