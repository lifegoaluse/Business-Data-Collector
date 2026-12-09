import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FolderOpen,
  Link2,
  Plus,
  Send,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/common/StatusBadge';

export const DashboardPage: React.FC = () => {
  const {
    companies,
    forms,
    collectionRequests,
    invitations,
    submissions,
    auditLogs,
  } = useApp();

  const [companyFilter, setCompanyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredSubmissions = submissions.filter((s) => {
    if (companyFilter !== 'all' && s.companyId !== companyFilter) return false;
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    return true;
  });

  const stats = [
    { label: 'Companies & Clients', value: companies.filter((c) => !c.archived).length, icon: Building2, color: 'text-blue-600', to: '/admin/companies' },
    { label: 'Published Forms', value: forms.filter((f) => f.status === 'published').length, icon: FileText, color: 'text-indigo-600', to: '/admin/forms' },
    { label: 'Active Requests', value: collectionRequests.filter((r) => r.status === 'active').length, icon: Send, color: 'text-emerald-600', to: '/admin/requests' },
    { label: 'Shared Invitations', value: invitations.filter((i) => i.status !== 'revoked').length, icon: Link2, color: 'text-cyan-600', to: '/admin/links' },
    { label: 'In Progress', value: filteredSubmissions.filter((s) => s.status === 'in_progress').length, icon: Clock, color: 'text-amber-600', to: '/admin/submissions' },
    { label: 'Submitted / Review', value: filteredSubmissions.filter((s) => ['submitted', 'under_review', 'resubmitted'].includes(s.status)).length, icon: CheckCircle2, color: 'text-blue-600', to: '/admin/review' },
    { label: 'Corrections Requested', value: filteredSubmissions.filter((s) => s.status === 'corrections_requested').length, icon: AlertTriangle, color: 'text-orange-600', to: '/admin/submissions' },
    { label: 'Approved', value: filteredSubmissions.filter((s) => s.status === 'approved').length, icon: CheckCircle2, color: 'text-emerald-600', to: '/admin/export' },
    { label: 'Uploaded Documents', value: filteredSubmissions.reduce((acc, s) => acc + s.files.length, 0), icon: FolderOpen, color: 'text-purple-600', to: '/admin/media' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time overview of data collection, submissions, and exports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/builder"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" /> Create Form
          </Link>
          <Link
            to="/admin/companies"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Building2 className="h-3.5 w-3.5" /> Create Company
          </Link>
          <Link
            to="/admin/requests"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Send className="h-3.5 w-3.5" /> Collection Request
          </Link>
          <Link
            to="/admin/export"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" /> Export Data
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-500">Filters:</span>
        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="all">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="all">All Statuses</option>
          <option value="in_progress">In Progress</option>
          <option value="submitted">Submitted</option>
          <option value="corrections_requested">Corrections Requested</option>
          <option value="approved">Approved</option>
        </select>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800">
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Submissions & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Submissions</h2>
            <Link to="/admin/submissions" className="text-xs font-medium text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredSubmissions.slice(0, 5).map((sub) => (
              <div key={sub.id} className="flex items-center justify-between py-2.5">
                <div>
                  <Link to={`/admin/review/${sub.id}`} className="text-sm font-medium text-slate-900 hover:text-blue-600 dark:text-white">
                    {sub.referenceNumber} — {sub.respondentName || 'Respondent'}
                  </Link>
                  <p className="text-xs text-slate-500">{sub.completionPercentage}% complete</p>
                </div>
                <StatusBadge status={sub.status} />
              </div>
            ))}
            {filteredSubmissions.length === 0 && (
              <p className="py-4 text-center text-xs text-slate-500">No submissions match the selected filters.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Activity</h2>
            <Link to="/admin/audit" className="text-xs font-medium text-blue-600 hover:underline">
              Audit Logs
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="py-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{log.action}</span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{log.details || `${log.resourceType} (${log.resourceId})`}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
