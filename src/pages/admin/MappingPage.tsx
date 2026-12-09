import React, { useState } from 'react';
import { GitBranch, Plus } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { executeMappingProfile } from '@/engines/mappingEngine';
import { TransformationType } from '@/types/domain';

export const MappingPage: React.FC = () => {
  const { mappingProfiles, submissions, forms, updateMappingProfile } = useApp();
  const [selectedProfileId, setSelectedProfileId] = useState(mappingProfiles[0]?.id || '');
  const [selectedSubId, setSelectedSubId] = useState(submissions[0]?.id || '');

  const profile = mappingProfiles.find((p) => p.id === selectedProfileId);
  const submission = submissions.find((s) => s.id === selectedSubId);
  const form = forms.find((f) => f.id === (profile?.formId || submission?.formId));

  const mappedJson = profile && submission ? executeMappingProfile(profile, submission) : {};

  const handleAddRule = () => {
    if (!profile || !form?.fields[0]) return;
    updateMappingProfile(profile.id, {
      rules: [
        ...profile.rules,
        {
          id: `mr-${Date.now()}`,
          sourceFieldId: form.fields[0].id,
          targetJsonPath: `customFields.${form.fields[0].name}`,
          transformation: 'trim',
          onlyIfApproved: false,
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">JSON Schema Mapping Engine</h1>
          <p className="text-sm text-slate-500">
            Map collected form fields into any external CMS or application JSON schema.
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedProfileId}
            onChange={(e) => setSelectedProfileId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            {mappingProfiles.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={selectedSubId}
            onChange={(e) => setSelectedSubId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            {submissions.map((s) => (
              <option key={s.id} value={s.id}>{s.referenceNumber}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Rules Editor */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <GitBranch className="h-4 w-4 text-blue-600" /> Mapping Rules
            </h2>
            <button
              onClick={handleAddRule}
              className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-2.5 py-1 text-xs font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Rule
            </button>
          </div>
          <div className="max-h-[500px] space-y-2 overflow-y-auto">
            {profile?.rules.map((rule) => (
              <div
                key={rule.id}
                className="grid grid-cols-12 items-center gap-2 rounded-lg border border-slate-100 p-2 text-xs dark:border-slate-800"
              >
                <select
                  value={rule.sourceFieldId}
                  onChange={(e) =>
                    updateMappingProfile(profile.id, {
                      rules: profile.rules.map((r) =>
                        r.id === rule.id ? { ...r, sourceFieldId: e.target.value } : r
                      ),
                    })
                  }
                  className="col-span-4 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-800"
                >
                  {form?.fields.map((f) => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
                <input
                  value={rule.targetJsonPath}
                  onChange={(e) =>
                    updateMappingProfile(profile.id, {
                      rules: profile.rules.map((r) =>
                        r.id === rule.id ? { ...r, targetJsonPath: e.target.value } : r
                      ),
                    })
                  }
                  className="col-span-5 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-800"
                />
                <select
                  value={rule.transformation}
                  onChange={(e) =>
                    updateMappingProfile(profile.id, {
                      rules: profile.rules.map((r) =>
                        r.id === rule.id
                          ? { ...r, transformation: e.target.value as TransformationType }
                          : r
                      ),
                    })
                  }
                  className="col-span-3 rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="none">None</option>
                  <option value="trim">Trim</option>
                  <option value="uppercase">Uppercase</option>
                  <option value="lowercase">Lowercase</option>
                  <option value="to_number">To Number</option>
                  <option value="yes_no_to_boolean">Yes/No → Bool</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Live JSON Preview */}
        <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-100">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Live Mapped JSON Preview
          </div>
          <pre className="max-h-[500px] overflow-auto text-xs text-emerald-300">
            {JSON.stringify(mappedJson, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};
