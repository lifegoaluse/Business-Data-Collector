import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle,
  Copy,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  DataClassification,
  FieldType,
  FormDefinition,
  FormField,
  FormSection,
} from '@/types/domain';
import { detectCircularDependencies } from '@/engines/conditionalLogic';

const FIELD_LIBRARY: { group: string; items: { type: FieldType; label: string }[] }[] = [
  {
    group: 'Basic Fields',
    items: [
      { type: 'short_text', label: 'Short Text' },
      { type: 'long_text', label: 'Long Text' },
      { type: 'number', label: 'Number' },
      { type: 'currency', label: 'Currency' },
      { type: 'email', label: 'Email' },
      { type: 'phone', label: 'Phone' },
      { type: 'url', label: 'Website URL' },
      { type: 'date', label: 'Date' },
    ],
  },
  {
    group: 'Selection Fields',
    items: [
      { type: 'dropdown', label: 'Dropdown' },
      { type: 'radio', label: 'Radio Buttons' },
      { type: 'checkboxes', label: 'Checkboxes' },
      { type: 'yes_no', label: 'Yes / No' },
      { type: 'rating', label: 'Rating' },
    ],
  },
  {
    group: 'Business Fields',
    items: [
      { type: 'company_name', label: 'Company Name' },
      { type: 'contact_person', label: 'Contact Person' },
      { type: 'business_address', label: 'Business Address' },
      { type: 'gstin', label: 'GSTIN' },
      { type: 'cin', label: 'CIN' },
      { type: 'udyam', label: 'Udyam Number' },
    ],
  },
  {
    group: 'Media & Advanced',
    items: [
      { type: 'single_image', label: 'Single Image' },
      { type: 'multi_image', label: 'Multiple Images' },
      { type: 'document_upload', label: 'Document Upload' },
      { type: 'logo_upload', label: 'Logo Upload' },
      { type: 'color_picker', label: 'Color Picker' },
      { type: 'repeatable_group', label: 'Repeatable Group' },
      { type: 'consent_checkbox', label: 'Consent Checkbox' },
    ],
  },
];

export const FormBuilderPage: React.FC = () => {
  const { formId } = useParams();
  const navigate = useNavigate();
  const { forms, addForm, updateForm, publishForm, saveAsTemplate } = useApp();

  const existing = formId ? forms.find((f) => f.id === formId) : undefined;

  const [draft, setDraft] = useState<FormDefinition>(() =>
    existing || {
      id: `form-new-${Date.now()}`,
      workspaceId: 'ws-demo-001',
      title: 'Untitled Form',
      slug: `untitled-form-${Date.now().toString().slice(-4)}`,
      description: '',
      status: 'draft',
      version: 1,
      isPublic: true,
      requiresAuth: false,
      sections: [{ id: 'sec-1', title: 'Section 1', order: 1 }],
      fields: [],
      createdBy: 'admin-demo',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );

  const [activeSectionId, setActiveSectionId] = useState<string>(draft.sections[0]?.id || 'sec-1');
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(draft.fields[0]?.id || null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [notice, setNotice] = useState<string | null>(null);

  const selectedField = draft.fields.find((f) => f.id === selectedFieldId) || null;

  const addSection = () => {
    const newSec: FormSection = {
      id: `sec-${Date.now()}`,
      title: `Section ${draft.sections.length + 1}`,
      order: draft.sections.length + 1,
    };
    setDraft((prev) => ({ ...prev, sections: [...prev.sections, newSec] }));
    setActiveSectionId(newSec.id);
  };

  const addFieldToSection = (type: FieldType, label: string) => {
    const id = `fld_${Date.now().toString().slice(-6)}`;
    const newField: FormField = {
      id,
      name: id,
      label,
      type,
      sectionId: activeSectionId,
      order: draft.fields.filter((f) => f.sectionId === activeSectionId).length + 1,
      width: 'full',
      classification: 'internal_business',
      includeInExport: true,
      options: ['dropdown', 'radio', 'checkboxes', 'multi_select'].includes(type)
        ? [
            { label: 'Option 1', value: 'option_1' },
            { label: 'Option 2', value: 'option_2' },
          ]
        : undefined,
    };
    setDraft((prev) => ({ ...prev, fields: [...prev.fields, newField] }));
    setSelectedFieldId(newField.id);
  };

  const updateSelectedField = (patch: Partial<FormField>) => {
    if (!selectedFieldId) return;
    setDraft((prev) => ({
      ...prev,
      fields: prev.fields.map((f) => (f.id === selectedFieldId ? { ...f, ...patch } : f)),
    }));
  };

  const duplicateField = (field: FormField) => {
    const copy: FormField = {
      ...field,
      id: `fld_${Date.now().toString().slice(-6)}`,
      name: `${field.name}_copy`,
      label: `${field.label} (Copy)`,
      order: field.order + 1,
    };
    setDraft((prev) => ({ ...prev, fields: [...prev.fields, copy] }));
    setSelectedFieldId(copy.id);
  };

  const deleteField = (id: string) => {
    setDraft((prev) => ({ ...prev, fields: prev.fields.filter((f) => f.id !== id) }));
    if (selectedFieldId === id) setSelectedFieldId(null);
  };

  const moveField = (id: string, dir: -1 | 1) => {
    const secFields = draft.fields.filter((f) => f.sectionId === activeSectionId);
    const idx = secFields.findIndex((f) => f.id === id);
    if (idx < 0 || idx + dir < 0 || idx + dir >= secFields.length) return;
    const targetId = secFields[idx + dir].id;
    setDraft((prev) => {
      const next = [...prev.fields];
      const aIdx = next.findIndex((f) => f.id === id);
      const bIdx = next.findIndex((f) => f.id === targetId);
      [next[aIdx], next[bIdx]] = [next[bIdx], next[aIdx]];
      return { ...prev, fields: next };
    });
  };

  const handleSave = () => {
    if (existing) {
      updateForm(existing.id, draft);
      setNotice('Form draft saved.');
    } else {
      const created = addForm(draft);
      setNotice('Form created.');
      navigate(`/admin/builder/${created.id}`);
    }
    setTimeout(() => setNotice(null), 3000);
  };

  const handlePublish = () => {
    const errors = detectCircularDependencies(draft);
    if (errors.length > 0) {
      setNotice(`Cannot publish: ${errors[0]}`);
      return;
    }
    if (existing) {
      updateForm(existing.id, draft);
      publishForm(existing.id);
    } else {
      const created = addForm({ ...draft, status: 'published' });
      navigate(`/admin/builder/${created.id}`);
    }
    setNotice('Form published successfully!');
    setTimeout(() => setNotice(null), 3000);
  };

  const canvasWidthClass =
    previewMode === 'mobile' ? 'max-w-sm' : previewMode === 'tablet' ? 'max-w-xl' : 'max-w-3xl';

  return (
    <div className="flex h-[calc(100vh-5rem)] flex-col gap-3">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <input
            value={draft.title}
            onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
            className="rounded border border-transparent bg-transparent px-1.5 py-0.5 text-base font-bold text-slate-900 hover:border-slate-300 focus:border-blue-500 focus:outline-none dark:text-white"
          />
          {notice && (
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
              {notice}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-lg border border-slate-200 p-0.5 sm:flex dark:border-slate-700">
            <button
              onClick={() => setPreviewMode('desktop')}
              className={`rounded p-1.5 ${previewMode === 'desktop' ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
              title="Desktop preview"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPreviewMode('tablet')}
              className={`rounded p-1.5 ${previewMode === 'tablet' ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
              title="Tablet preview"
            >
              <Tablet className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPreviewMode('mobile')}
              className={`rounded p-1.5 ${previewMode === 'mobile' ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
              title="Mobile preview"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={() => {
              saveAsTemplate(draft, `${draft.title} Template`, 'Custom');
              setNotice('Saved as reusable template.');
              setTimeout(() => setNotice(null), 3000);
            }}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700"
          >
            Save as Template
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            onClick={handlePublish}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
          >
            <CheckCircle className="h-3.5 w-3.5" /> Publish
          </button>
        </div>
      </div>

      {/* 3-Panel Builder */}
      <div className="grid flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-12">
        {/* Left Panel: Field Library */}
        <div className="overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Field Library
          </h2>
          <div className="space-y-4">
            {FIELD_LIBRARY.map((group) => (
              <div key={group.group}>
                <div className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  {group.group}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {group.items.map((item) => (
                    <button
                      key={item.type}
                      onClick={() => addFieldToSection(item.type, item.label)}
                      className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-left text-xs text-slate-700 hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Plus className="h-3 w-3 shrink-0 text-blue-600" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center Panel: Form Canvas */}
        <div className="overflow-y-auto rounded-xl border border-slate-200 bg-slate-100 p-4 lg:col-span-6 dark:border-slate-800 dark:bg-slate-950">
          <div className={`mx-auto space-y-4 ${canvasWidthClass}`}>
            {/* Section Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {draft.sections.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    activeSectionId === sec.id
                      ? 'bg-blue-700 text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {sec.title}
                </button>
              ))}
              <button
                onClick={addSection}
                className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 py-1.5 text-xs text-slate-600 hover:border-blue-500 hover:text-blue-600"
              >
                <Plus className="h-3.5 w-3.5" /> Add Section
              </button>
            </div>

            {/* Fields in Active Section */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              {draft.fields
                .filter((f) => f.sectionId === activeSectionId)
                .map((field) => (
                  <div
                    key={field.id}
                    onClick={() => setSelectedFieldId(field.id)}
                    className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                      selectedFieldId === field.id
                        ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          {field.label}
                          {field.required && <span className="ml-1 text-red-500">*</span>}
                        </span>
                        <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800">
                          {field.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => moveField(field.id, -1)} className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700">
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => moveField(field.id, 1)} className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => duplicateField(field)} className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700">
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => deleteField(field.id)} className="rounded p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {draft.fields.filter((f) => f.sectionId === activeSectionId).length === 0 && (
                <div className="py-10 text-center text-xs text-slate-400">
                  Click any field from the Field Library on the left to add it to this section.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Field Properties */}
        <div className="overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Field Properties
          </h2>
          {selectedField ? (
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Label</label>
                <input
                  value={selectedField.label}
                  onChange={(e) => updateSelectedField({ label: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Stable Field ID</label>
                <input
                  value={selectedField.id}
                  disabled
                  className="mt-1 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Internal Name</label>
                <input
                  value={selectedField.name}
                  onChange={(e) => updateSelectedField({ name: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Placeholder</label>
                <input
                  value={selectedField.placeholder || ''}
                  onChange={(e) => updateSelectedField({ placeholder: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Data Classification</label>
                <select
                  value={selectedField.classification}
                  onChange={(e) =>
                    updateSelectedField({ classification: e.target.value as DataClassification })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="public_company">Public Company Info</option>
                  <option value="internal_business">Internal Business Info</option>
                  <option value="confidential">Confidential</option>
                  <option value="personal">Personal Info</option>
                  <option value="restricted_documents">Restricted Documents</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">JSON Output Path</label>
                <input
                  value={selectedField.jsonPath || ''}
                  onChange={(e) => updateSelectedField({ jsonPath: e.target.value })}
                  placeholder="e.g. company.name"
                  className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <label className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  checked={Boolean(selectedField.required)}
                  onChange={(e) => updateSelectedField({ required: e.target.checked })}
                />
                <span className="font-medium text-slate-700 dark:text-slate-300">Required field</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedField.includeInExport !== false}
                  onChange={(e) => updateSelectedField({ includeInExport: e.target.checked })}
                />
                <span className="font-medium text-slate-700 dark:text-slate-300">Include in Exports</span>
              </label>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Select a field on the canvas to edit its properties.</p>
          )}
        </div>
      </div>
    </div>
  );
};
