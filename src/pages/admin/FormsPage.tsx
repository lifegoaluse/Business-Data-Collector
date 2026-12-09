import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Edit, ExternalLink, FileText, Link2, Plus, Send } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/common/StatusBadge';

export const FormsPage: React.FC = () => {
  const { forms, addForm, publishForm } = useApp();
  const navigate = useNavigate();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleDuplicate = (formId: string) => {
    const src = forms.find((f) => f.id === formId);
    if (!src) return;
    const copy = addForm({
      title: `${src.title} (Copy)`,
      slug: `${src.slug}-copy-${Date.now().toString().slice(-4)}`,
      description: src.description,
      category: src.category,
      status: 'draft',
      version: 1,
      isPublic: src.isPublic,
      requiresAuth: src.requiresAuth,
      sections: src.sections,
      fields: src.fields,
      createdBy: 'admin-demo',
    });
    navigate(`/admin/builder/${copy.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Forms</h1>
          <p className="text-sm text-slate-500">Create, publish, duplicate, and manage data collection forms.</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/templates"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            From Template
          </Link>
          <Link
            to="/admin/builder"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" /> New Blank Form
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {forms.map((form) => (
          <div
            key={form.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">{form.title}</h3>
                </div>
                <StatusBadge status={form.status} />
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-slate-500">{form.description || 'No description.'}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                <span>{form.sections.length} sections</span>
                <span>•</span>
                <span>{form.fields.length} fields</span>
                <span>•</span>
                <span>v{form.version}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <Link
                to={`/admin/builder/${form.id}`}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
              >
                <Edit className="h-3.5 w-3.5" /> Edit
              </Link>
              <button
                onClick={() => handleDuplicate(form.id)}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
              >
                <Copy className="h-3.5 w-3.5" /> Duplicate
              </button>
              {form.status === 'draft' && (
                <button
                  onClick={() => publishForm(form.id)}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  Publish
                </button>
              )}
              {form.status === 'published' && (
                <>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/f/${form.slug}`);
                      setCopiedId(form.id);
                      setTimeout(() => setCopiedId(null), 2000);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    {copiedId === form.id ? 'Copied!' : 'Copy Link'}
                  </button>
                  <Link
                    to={`/f/${form.slug}`}
                    target="_blank"
                    className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Open
                  </Link>
                </>
              )}
              <Link
                to="/admin/requests"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-600 dark:text-slate-400"
                title="Create Collection Request"
              >
                <Send className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
