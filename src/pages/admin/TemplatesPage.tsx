import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSpreadsheet, Plus, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const TemplatesPage: React.FC = () => {
  const { templates, addForm } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = templates.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleUseTemplate = (templateId: string) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;
    const form = addForm({
      title: tpl.name,
      slug: `${tpl.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      description: tpl.description,
      category: tpl.category,
      status: 'draft',
      version: 1,
      isPublic: true,
      requiresAuth: false,
      sections: tpl.sections,
      fields: tpl.fields,
      createdBy: 'admin-demo',
    });
    navigate(`/admin/builder/${form.id}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Form Templates</h1>
        <p className="text-sm text-slate-500">
          Start from 14+ industry-ready templates or your own saved templates.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search templates..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  {tpl.category}
                </span>
                {tpl.isSystem && (
                  <span className="text-[11px] text-slate-400">System</span>
                )}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-slate-900 dark:text-white">{tpl.name}</h3>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">{tpl.description}</p>
              <p className="mt-2 text-xs text-slate-400">
                {tpl.sections.length} sections • {tpl.fields.length} fields
              </p>
            </div>
            <button
              onClick={() => handleUseTemplate(tpl.id)}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" /> Use Template
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
