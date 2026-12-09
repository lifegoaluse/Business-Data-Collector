import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from '@/context/AppContext';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { DashboardPage } from '@/pages/admin/DashboardPage';
import { CompaniesPage } from '@/pages/admin/CompaniesPage';
import { FormsPage } from '@/pages/admin/FormsPage';
import { TemplatesPage } from '@/pages/admin/TemplatesPage';
import { FormBuilderPage } from '@/pages/admin/FormBuilderPage';
import { CollectionRequestsPage } from '@/pages/admin/CollectionRequestsPage';
import { SharedLinksPage } from '@/pages/admin/SharedLinksPage';
import { SubmissionsPage } from '@/pages/admin/SubmissionsPage';
import { ReviewPage } from '@/pages/admin/ReviewPage';
import { MissingInfoPage } from '@/pages/admin/MissingInfoPage';
import { MappingPage } from '@/pages/admin/MappingPage';
import { ExportCenterPage } from '@/pages/admin/ExportCenterPage';
import {
  AuditLogsPage,
  BrandingSettingsPage,
  DataRegistryPage,
  DocumentsMediaPage,
  IntegrationsPage,
  NotificationsPage,
  UsersRolesPage,
} from '@/pages/admin/AdminUtilityPages';
import { RespondentPortalPage } from '@/pages/respondent/RespondentPortalPage';

const LoginPage: React.FC = () => {
  const { loginDemo } = useApp();
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Business Data Collector</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to access the Administrator Workspace.</p>
        <button
          onClick={() => loginDemo('admin@businessdatacollector.demo', 'workspace_admin')}
          className="mt-6 w-full rounded-xl bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Sign In (Demo Workspace Admin)
        </button>
      </div>
    </div>
  );
};

const ProtectedAdmin: React.FC = () => {
  const { user } = useApp();
  if (!user) return <LoginPage />;
  return <AdminLayout />;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/f/:slug" element={<RespondentPortalPage />} />
          <Route path="/invite/:token" element={<RespondentPortalPage />} />
          <Route path="/resume/:token" element={<RespondentPortalPage />} />

          <Route path="/admin" element={<ProtectedAdmin />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="overview" element={<DashboardPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="activity" element={<AuditLogsPage />} />
            <Route path="companies" element={<CompaniesPage />} />
            <Route path="forms" element={<FormsPage />} />
            <Route path="builder" element={<FormBuilderPage />} />
            <Route path="builder/:formId" element={<FormBuilderPage />} />
            <Route path="templates" element={<TemplatesPage />} />
            <Route path="requests" element={<CollectionRequestsPage />} />
            <Route path="links" element={<SharedLinksPage />} />
            <Route path="submissions" element={<SubmissionsPage />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="review/:submissionId" element={<ReviewPage />} />
            <Route path="missing-info" element={<MissingInfoPage />} />
            <Route path="media" element={<DocumentsMediaPage />} />
            <Route path="registry" element={<DataRegistryPage />} />
            <Route path="mapping" element={<MappingPage />} />
            <Route path="export" element={<ExportCenterPage />} />
            <Route path="users" element={<UsersRolesPage />} />
            <Route path="audit" element={<AuditLogsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="integrations" element={<IntegrationsPage />} />
            <Route path="branding" element={<BrandingSettingsPage />} />
            <Route path="settings" element={<BrandingSettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
