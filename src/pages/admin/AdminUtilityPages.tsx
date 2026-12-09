import React from 'react';
import { Bell, Database, FolderOpen, Palette, Plug, Settings, Shield, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const DocumentsMediaPage: React.FC = () => {
  const { submissions } = useApp();
  const allFiles = submissions.flatMap((s) => s.files);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Documents & Media</h1>
        <p className="text-sm text-slate-500">Centralized inventory of uploaded files across all submissions.</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        {allFiles.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            <FolderOpen className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            No files uploaded yet. Files uploaded by respondents will appear here.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {allFiles.map((f) => (
              <li key={f.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>{f.fileName}</span>
                <span className="text-xs text-slate-500">{Math.round(f.sizeBytes / 1024)} KB</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export const DataRegistryPage: React.FC = () => {
  const { companies, submissions } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Data Registry</h1>
        <p className="text-sm text-slate-500">Structured registry of approved company records ready for external sync.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {companies.map((c) => {
          const count = submissions.filter((s) => s.companyId === c.id).length;
          return (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 font-semibold">
                <Database className="h-4 w-4 text-blue-600" /> {c.name}
              </div>
              <p className="mt-1 text-xs text-slate-500">{count} submission(s) recorded</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const UsersRolesPage: React.FC = () => {
  const roles = [
    { name: 'Super Administrator', desc: 'Manage workspaces, administrators, system settings, and audit logs.' },
    { name: 'Workspace Administrator', desc: 'Manage companies, forms, collection requests, submissions, and exports.' },
    { name: 'Form Manager', desc: 'Create, edit, and publish authorized forms and templates.' },
    { name: 'Reviewer', desc: 'Review submissions, add notes, request corrections, and approve fields.' },
    { name: 'Export Manager', desc: 'Export approved data in JSON, Excel, PDF, and ZIP formats.' },
    { name: 'Viewer', desc: 'Read authorized information without modifying it.' },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Users & Roles</h1>
        <p className="text-sm text-slate-500">Role-based access control enforced in backend & Firestore/Storage rules.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {roles.map((r) => (
          <div key={r.name} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 font-semibold">
              <Users className="h-4 w-4 text-blue-600" /> {r.name}
            </div>
            <p className="mt-1 text-xs text-slate-500">{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AuditLogsPage: React.FC = () => {
  const { auditLogs } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-sm text-slate-500">Immutable record of administrative actions, publications, and exports.</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {auditLogs.map((log) => (
            <div key={log.id} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <div className="flex items-center gap-2 font-medium">
                  <Shield className="h-3.5 w-3.5 text-blue-600" /> {log.action}
                </div>
                <div className="text-xs text-slate-500">{log.details} • by {log.actorName}</div>
              </div>
              <span className="text-xs text-slate-400">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notifications</h1>
        <p className="text-sm text-slate-500">System alerts for submissions, corrections, and exports.</p>
      </div>
      <div className="space-y-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`cursor-pointer rounded-xl border p-4 ${
              n.read ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900' : 'border-blue-300 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/30'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Bell className="h-4 w-4 text-blue-600" /> {n.title}
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const IntegrationsPage: React.FC = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold">Integrations & Webhooks</h1>
      <p className="text-sm text-slate-500">Connect external CMS, CRM, or ERP applications via JSON export or signed webhooks.</p>
    </div>
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 font-semibold">
        <Plug className="h-5 w-5 text-blue-600" /> MYG Engineering CMS Integration Profile
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Independent integration profile. Exports approved company data as CMS-compatible JSON for manual import or authorized API sync without touching production databases directly.
      </p>
    </div>
  </div>
);

export const BrandingSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Application Branding & Settings</h1>
        <p className="text-sm text-slate-500">Customize workspace name, colors, support contact, and retention policies.</p>
      </div>
      <div className="grid max-w-2xl grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium"><Palette className="h-3.5 w-3.5" /> Application Name</label>
          <input
            value={settings.appName}
            onChange={(e) => updateSettings({ appName: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium"><Settings className="h-3.5 w-3.5" /> Workspace Name</label>
          <input
            value={settings.workspaceName}
            onChange={(e) => updateSettings({ workspaceName: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="block text-xs font-medium">Support Email</label>
          <input
            value={settings.supportEmail || ''}
            onChange={(e) => updateSettings({ supportEmail: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>
    </div>
  );
};
