import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuditLog,
  CollectionRequest,
  Company,
  CorrectionRequest,
  FieldReviewRecord,
  FormDefinition,
  FormTemplate,
  Invitation,
  MappingProfile,
  NotificationItem,
  Submission,
  SubmissionStatus,
  UserRole,
  WorkspaceSettings,
} from '@/types/domain';
import {
  DEMO_WORKSPACE_ID,
  demoAuditLogs,
  demoCollectionRequests,
  demoCompanies,
  demoForms,
  demoInvitations,
  demoMappingProfiles,
  demoNotifications,
  demoSettings,
  demoSubmissions,
} from '@/data/demoData';
import { SYSTEM_TEMPLATES } from '@/data/templates';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
}

interface AppContextValue {
  user: AuthUser | null;
  loginDemo: (email?: string, role?: UserRole) => void;
  logout: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  language: 'en' | 'hi' | 'mr';
  setLanguage: (lang: 'en' | 'hi' | 'mr') => void;

  companies: Company[];
  addCompany: (company: Omit<Company, 'id' | 'workspaceId' | 'createdAt' | 'updatedAt'>) => Company;
  updateCompany: (id: string, patch: Partial<Company>) => void;

  forms: FormDefinition[];
  addForm: (form: Omit<FormDefinition, 'id' | 'workspaceId' | 'createdAt' | 'updatedAt'>) => FormDefinition;
  updateForm: (id: string, patch: Partial<FormDefinition>) => void;
  publishForm: (id: string) => void;

  templates: FormTemplate[];
  saveAsTemplate: (form: FormDefinition, name: string, category: string) => FormTemplate;

  collectionRequests: CollectionRequest[];
  addCollectionRequest: (req: Omit<CollectionRequest, 'id' | 'workspaceId' | 'createdAt' | 'updatedAt'>) => CollectionRequest;

  invitations: Invitation[];
  createInvitation: (collectionRequestId: string, formId: string, companyId?: string, email?: string, name?: string) => Invitation;
  revokeInvitation: (id: string) => void;

  submissions: Submission[];
  upsertSubmission: (sub: Submission) => void;
  updateSubmissionStatus: (id: string, status: SubmissionStatus) => void;
  updateFieldReview: (submissionId: string, review: FieldReviewRecord) => void;
  createCorrectionRequest: (submissionId: string, req: Omit<CorrectionRequest, 'id' | 'workspaceId' | 'createdAt' | 'status'>) => void;

  mappingProfiles: MappingProfile[];
  addMappingProfile: (profile: Omit<MappingProfile, 'id' | 'workspaceId' | 'createdAt' | 'updatedAt'>) => MappingProfile;
  updateMappingProfile: (id: string, patch: Partial<MappingProfile>) => void;

  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  settings: WorkspaceSettings;
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEY = 'bdc_workspace_state_v1';

function loadPersistedState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] !== undefined ? parsed[key] : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() =>
    loadPersistedState('user', {
      uid: 'admin-demo',
      email: 'admin@businessdatacollector.demo',
      displayName: 'Workspace Admin',
      role: 'workspace_admin',
    })
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadPersistedState('theme', 'light'));
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>(() => loadPersistedState('language', 'en'));

  const [companies, setCompanies] = useState<Company[]>(() => loadPersistedState('companies', demoCompanies));
  const [forms, setForms] = useState<FormDefinition[]>(() => loadPersistedState('forms', demoForms));
  const [templates, setTemplates] = useState<FormTemplate[]>(() => loadPersistedState('templates', SYSTEM_TEMPLATES));
  const [collectionRequests, setCollectionRequests] = useState<CollectionRequest[]>(() =>
    loadPersistedState('collectionRequests', demoCollectionRequests)
  );
  const [invitations, setInvitations] = useState<Invitation[]>(() =>
    loadPersistedState('invitations', demoInvitations)
  );
  const [submissions, setSubmissions] = useState<Submission[]>(() =>
    loadPersistedState('submissions', demoSubmissions)
  );
  const [mappingProfiles, setMappingProfiles] = useState<MappingProfile[]>(() =>
    loadPersistedState('mappingProfiles', demoMappingProfiles)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => loadPersistedState('auditLogs', demoAuditLogs));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadPersistedState('notifications', demoNotifications)
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(() =>
    loadPersistedState('settings', demoSettings)
  );

  // Load submissions from Supabase on mount
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from('submissions')
      .select('*')
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          const mapped: Submission[] = data.map((row) => ({
            id: row.id,
            referenceNumber: row.reference_number,
            workspaceId: row.workspace_id,
            collectionRequestId: row.collection_request_id ?? undefined,
            invitationId: row.invitation_id ?? undefined,
            companyId: row.company_id ?? undefined,
            formId: row.form_id,
            formVersion: row.form_version,
            respondentName: row.respondent_name ?? undefined,
            respondentEmail: row.respondent_email ?? undefined,
            status: row.status as SubmissionStatus,
            completionPercentage: row.completion_percentage,
            answers: row.answers ?? {},
            responseStates: row.response_states ?? {},
            files: row.files ?? [],
            reviews: row.reviews ?? {},
            correctionRequests: row.correction_requests ?? [],
            lastSavedAt: row.last_saved_at ?? undefined,
            submittedAt: row.submitted_at ?? undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          }));
          setSubmissions((prev) => {
            const ids = new Set(mapped.map((m) => m.id));
            return [...mapped, ...prev.filter((p) => !ids.has(p.id))];
          });
        }
      });
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user,
          theme,
          language,
          companies,
          forms,
          templates,
          collectionRequests,
          invitations,
          submissions,
          mappingProfiles,
          auditLogs,
          notifications,
          settings,
        })
      );
    } catch {
      // Ignore quota errors in demo mode
    }
  }, [
    user,
    theme,
    language,
    companies,
    forms,
    templates,
    collectionRequests,
    invitations,
    submissions,
    mappingProfiles,
    auditLogs,
    notifications,
    settings,
  ]);

  const addAudit = (action: string, resourceType: string, resourceId: string, details?: string) => {
    const entry: AuditLog = {
      id: `audit-${Date.now()}`,
      workspaceId: DEMO_WORKSPACE_ID,
      actorId: user?.uid || 'system',
      actorName: user?.displayName || 'System',
      action,
      resourceType,
      resourceId,
      details,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const loginDemo = (email = 'admin@businessdatacollector.demo', role: UserRole = 'workspace_admin') => {
    setUser({
      uid: 'admin-demo',
      email,
      displayName: email.split('@')[0],
      role,
    });
  };

  const logout = () => setUser(null);
  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  const addCompany = (data: Omit<Company, 'id' | 'workspaceId' | 'createdAt' | 'updatedAt'>): Company => {
    const now = new Date().toISOString();
    const created: Company = {
      ...data,
      id: `comp-${Date.now()}`,
      workspaceId: DEMO_WORKSPACE_ID,
      createdAt: now,
      updatedAt: now,
    };
    setCompanies((prev) => [created, ...prev]);
    addAudit('COMPANY_CREATED', 'company', created.id, `Created company ${created.name}`);
    return created;
  };

  const updateCompany = (id: string, patch: Partial<Company>) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c))
    );
  };

  const addForm = (data: Omit<FormDefinition, 'id' | 'workspaceId' | 'createdAt' | 'updatedAt'>): FormDefinition => {
    const now = new Date().toISOString();
    const created: FormDefinition = {
      ...data,
      id: `form-${Date.now()}`,
      workspaceId: DEMO_WORKSPACE_ID,
      createdAt: now,
      updatedAt: now,
    };
    setForms((prev) => [created, ...prev]);
    addAudit('FORM_CREATED', 'form', created.id, `Created form ${created.title}`);
    return created;
  };

  const updateForm = (id: string, patch: Partial<FormDefinition>) => {
    setForms((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...patch, updatedAt: new Date().toISOString() } : f))
    );
  };

  const publishForm = (id: string) => {
    setForms((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, status: 'published', version: f.version + 1, updatedAt: new Date().toISOString() }
          : f
      )
    );
    addAudit('FORM_PUBLISHED', 'form', id, 'Published form');
  };

  const saveAsTemplate = (form: FormDefinition, name: string, category: string): FormTemplate => {
    const tpl: FormTemplate = {
      id: `tpl-${Date.now()}`,
      name,
      category,
      description: form.description || `Custom template from ${form.title}`,
      isSystem: false,
      sections: form.sections,
      fields: form.fields,
      createdAt: new Date().toISOString(),
    };
    setTemplates((prev) => [tpl, ...prev]);
    return tpl;
  };

  const addCollectionRequest = (
    data: Omit<CollectionRequest, 'id' | 'workspaceId' | 'createdAt' | 'updatedAt'>
  ): CollectionRequest => {
    const now = new Date().toISOString();
    const created: CollectionRequest = {
      ...data,
      id: `req-${Date.now()}`,
      workspaceId: DEMO_WORKSPACE_ID,
      createdAt: now,
      updatedAt: now,
    };
    setCollectionRequests((prev) => [created, ...prev]);
    addAudit('COLLECTION_REQUEST_CREATED', 'collection_request', created.id, created.title);
    return created;
  };

  const createInvitation = (
    collectionRequestId: string,
    formId: string,
    companyId?: string,
    email?: string,
    name?: string
  ): Invitation => {
    const randomBytes = crypto.getRandomValues(new Uint8Array(16));
    const rawToken = Array.from(randomBytes, (b) => b.toString(16).padStart(2, '0')).join('');
    const inv: Invitation = {
      id: `inv-${Date.now()}`,
      workspaceId: DEMO_WORKSPACE_ID,
      collectionRequestId,
      formId,
      companyId,
      tokenHash: `sha256-${rawToken.slice(0, 16)}`,
      rawToken,
      respondentEmail: email,
      respondentName: name,
      status: 'active',
      expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
      createdAt: new Date().toISOString(),
    };
    setInvitations((prev) => [inv, ...prev]);
    addAudit('INVITATION_CREATED', 'invitation', inv.id, `Created invitation for ${email || 'respondent'}`);
    return inv;
  };

  const revokeInvitation = (id: string) => {
    setInvitations((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'revoked' } : i)));
    addAudit('INVITATION_REVOKED', 'invitation', id, 'Revoked invitation link');
  };

  const syncSubmissionToSupabase = (sub: Submission) => {
    if (!isSupabaseConfigured) return;
    void supabase.from('submissions').upsert({
      id: sub.id,
      reference_number: sub.referenceNumber,
      workspace_id: sub.workspaceId,
      collection_request_id: sub.collectionRequestId ?? null,
      invitation_id: sub.invitationId ?? null,
      company_id: sub.companyId ?? null,
      form_id: sub.formId,
      form_version: sub.formVersion,
      respondent_name: sub.respondentName ?? null,
      respondent_email: sub.respondentEmail ?? null,
      status: sub.status,
      completion_percentage: sub.completionPercentage,
      answers: sub.answers,
      response_states: sub.responseStates,
      files: sub.files,
      reviews: sub.reviews,
      correction_requests: sub.correctionRequests,
      last_saved_at: sub.lastSavedAt ?? null,
      submitted_at: sub.submittedAt ?? null,
      created_at: sub.createdAt,
      updated_at: sub.updatedAt,
    });
  };

  const upsertSubmission = (sub: Submission) => {
    setSubmissions((prev) => {
      const exists = prev.some((s) => s.id === sub.id);
      if (exists) {
        return prev.map((s) => (s.id === sub.id ? sub : s));
      }
      return [sub, ...prev];
    });
    syncSubmissionToSupabase(sub);
  };

  const updateSubmissionStatus = (id: string, status: SubmissionStatus) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status, updatedAt: new Date().toISOString() } : s))
    );
    addAudit('SUBMISSION_STATUS_UPDATED', 'submission', id, `Status changed to ${status}`);
  };

  const updateFieldReview = (submissionId: string, review: FieldReviewRecord) => {
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? {
              ...s,
              reviews: { ...s.reviews, [review.fieldId]: review },
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );
  };

  const createCorrectionRequest = (
    submissionId: string,
    req: Omit<CorrectionRequest, 'id' | 'workspaceId' | 'createdAt' | 'status'>
  ) => {
    const newReq: CorrectionRequest = {
      ...req,
      id: `corr-${Date.now()}`,
      workspaceId: DEMO_WORKSPACE_ID,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? {
              ...s,
              status: 'corrections_requested',
              correctionRequests: [newReq, ...s.correctionRequests],
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );
    addAudit('CORRECTION_REQUESTED', 'submission', submissionId, `Requested corrections for ${req.requestedFieldIds.length} fields`);
  };

  const addMappingProfile = (
    data: Omit<MappingProfile, 'id' | 'workspaceId' | 'createdAt' | 'updatedAt'>
  ): MappingProfile => {
    const now = new Date().toISOString();
    const created: MappingProfile = {
      ...data,
      id: `map-${Date.now()}`,
      workspaceId: DEMO_WORKSPACE_ID,
      createdAt: now,
      updatedAt: now,
    };
    setMappingProfiles((prev) => [created, ...prev]);
    return created;
  };

  const updateMappingProfile = (id: string, patch: Partial<MappingProfile>) => {
    setMappingProfiles((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch, updatedAt: new Date().toISOString() } : m))
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const updateSettings = (patch: Partial<WorkspaceSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loginDemo,
        logout,
        theme,
        toggleTheme,
        language,
        setLanguage,
        companies,
        addCompany,
        updateCompany,
        forms,
        addForm,
        updateForm,
        publishForm,
        templates,
        saveAsTemplate,
        collectionRequests,
        addCollectionRequest,
        invitations,
        createInvitation,
        revokeInvitation,
        submissions,
        upsertSubmission,
        updateSubmissionStatus,
        updateFieldReview,
        createCorrectionRequest,
        mappingProfiles,
        addMappingProfile,
        updateMappingProfile,
        auditLogs,
        notifications,
        markNotificationRead,
        settings,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
