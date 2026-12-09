import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Send } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CollectionMode } from '@/types/domain';

export const CollectionRequestsPage: React.FC = () => {
  const { companies, forms, collectionRequests, addCollectionRequest, createInvitation } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState('');
  const [companyId, setCompanyId] = useState(companies[0]?.id || '');
  const [formId, setFormId] = useState(forms[0]?.id || '');
  const [mode, setMode] = useState<CollectionMode>('single_respondent');
  const [respondentName, setRespondentName] = useState('');
  const [respondentEmail, setRespondentEmail] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [instructions, setInstructions] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const form = forms.find((f) => f.id === formId);
    if (!title.trim() || !form) return;

    const req = addCollectionRequest({
      title: title.trim(),
      companyId: companyId || undefined,
      formId: form.id,
      formVersion: form.version,
      mode,
      respondentName: respondentName.trim() || undefined,
      respondentEmail: respondentEmail.trim() || undefined,
      dueDate: dueDate || undefined,
      instructions: instructions.trim() || undefined,
      requiresVerification: mode === 'restricted_invitation',
      maxSubmissions: mode === 'multiple_respondents' ? 100 : 1,
      status: 'active',
      createdBy: 'admin-demo',
    });

    createInvitation(req.id, form.id, companyId || undefined, respondentEmail || undefined, respondentName || undefined);

    setTitle('');
    setRespondentName('');
    setRespondentEmail('');
    setInstructions('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Collection Requests</h1>
          <p className="text-sm text-slate-500">Create and track targeted data collection requests with invitation links.</p>
        </div>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" /> New Collection Request
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium">Request Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q4 Company Data Collection"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Company / Client</label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">General / No Company</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium">Form *</label>
            <select
              value={formId}
              onChange={(e) => setFormId(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {forms.map((f) => (
                <option key={f.id} value={f.id}>{f.title} (v{f.version})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium">Collection Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as CollectionMode)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="single_respondent">Single Respondent</option>
              <option value="multiple_respondents">Multiple Respondents</option>
              <option value="restricted_invitation">Restricted Invitation</option>
              <option value="public_general">Public General-Purpose</option>
              <option value="internal_org">Internal Organization</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Respondent Name</label>
            <input
              value={respondentName}
              onChange={(e) => setRespondentName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Respondent Email</label>
            <input
              type="email"
              value={respondentEmail}
              onChange={(e) => setRespondentEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium">Instructions for Respondent</label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setShowCreate(false)} className="rounded-md border px-3 py-1.5 text-xs">
              Cancel
            </button>
            <button type="submit" className="rounded-md bg-blue-700 px-4 py-1.5 text-xs font-medium text-white">
              Create & Generate Link
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {collectionRequests.map((req) => {
          const company = companies.find((c) => c.id === req.companyId);
          const form = forms.find((f) => f.id === req.formId);
          return (
            <div
              key={req.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Send className="h-4 w-4 text-blue-600" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">{req.title}</h3>
                  <StatusBadge status={req.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {company?.name || 'General'} • {form?.title || req.formId} • Mode: {req.mode.replace(/_/g, ' ')}
                </p>
              </div>
              <Link
                to="/admin/links"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
              >
                Manage Shared Links
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};
