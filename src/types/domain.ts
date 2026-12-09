export type UserRole =
  | 'super_admin'
  | 'workspace_admin'
  | 'form_manager'
  | 'reviewer'
  | 'export_manager'
  | 'viewer'
  | 'respondent';

export type DataClassification =
  | 'public_company'
  | 'internal_business'
  | 'confidential'
  | 'personal'
  | 'restricted_documents';

export type FieldResponseState =
  | 'answered'
  | 'not_applicable'
  | 'unavailable'
  | 'will_provide_later'
  | 'confidential_contact_admin';

export type FieldType =
  // Basic Fields
  | 'short_text'
  | 'long_text'
  | 'rich_text'
  | 'number'
  | 'decimal'
  | 'currency'
  | 'percentage'
  | 'email'
  | 'phone'
  | 'url'
  | 'date'
  | 'time'
  | 'datetime'
  // Selection Fields
  | 'dropdown'
  | 'searchable_dropdown'
  | 'radio'
  | 'checkboxes'
  | 'multi_select'
  | 'yes_no'
  | 'rating'
  | 'slider'
  | 'toggle'
  // Business Fields
  | 'company_name'
  | 'contact_person'
  | 'business_address'
  | 'registered_address'
  | 'gstin'
  | 'cin'
  | 'udyam'
  | 'country'
  | 'state'
  | 'city'
  | 'postal_code'
  | 'industry'
  | 'business_category'
  | 'social_links'
  // Media Fields
  | 'single_image'
  | 'multi_image'
  | 'document_upload'
  | 'multi_document'
  | 'video_upload'
  | 'audio_upload'
  | 'external_media_url'
  // Advanced Fields
  | 'repeatable_group'
  | 'dynamic_table'
  | 'product_spec_table'
  | 'key_value_pairs'
  | 'structured_object'
  | 'array_field'
  | 'color_picker'
  | 'logo_upload'
  | 'digital_acknowledgment'
  | 'consent_checkbox'
  | 'section_heading'
  | 'info_block'
  | 'divider'
  | 'hidden_metadata'
  | 'calculated';

export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'greater_than'
  | 'less_than'
  | 'is_empty'
  | 'is_not_empty'
  | 'includes_option';

export interface ConditionRule {
  id: string;
  sourceFieldId: string;
  operator: ConditionOperator;
  value?: string | number | boolean | string[];
}

export interface ConditionGroup {
  combinator: 'all' | 'any';
  rules: ConditionRule[];
}

export interface FieldOption {
  label: string;
  value: string;
}

export interface SubFieldDefinition {
  id: string;
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: FieldOption[];
}

export interface CalculatedConfig {
  operation: 'sum' | 'subtract' | 'multiply' | 'divide' | 'concat' | 'count';
  sourceFieldIds: string[];
  separator?: string;
}

export interface FormField {
  id: string; // Stable ID
  name: string; // Internal field name
  label: string;
  type: FieldType;
  sectionId: string;
  order: number;
  width?: 'full' | 'half' | 'third';
  description?: string;
  placeholder?: string;
  helpText?: string;
  exampleValue?: string;
  defaultValue?: unknown;
  required?: boolean;
  readOnly?: boolean;
  minLength?: number;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
  allowedFileTypes?: string[];
  maxFileSizeMB?: number;
  maxFiles?: number;
  customValidationMessage?: string;
  options?: FieldOption[];
  subFields?: SubFieldDefinition[];
  calculatedConfig?: CalculatedConfig;
  visibilityCondition?: ConditionGroup;
  requiredCondition?: ConditionGroup;
  classification: DataClassification;
  jsonPath?: string;
  includeInExport?: boolean;
  allowResponseState?: boolean;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  order: number;
  repeatable?: boolean;
  minItems?: number;
  maxItems?: number;
  visibilityCondition?: ConditionGroup;
}

export type FormStatus = 'draft' | 'published' | 'archived';

export interface FormDefinition {
  id: string;
  workspaceId: string;
  title: string;
  slug: string;
  description?: string;
  category?: string;
  status: FormStatus;
  version: number;
  isPublic?: boolean;
  requiresAuth?: boolean;
  estimatedMinutes?: number;
  sections: FormSection[];
  fields: FormField[];
  brandingOverride?: {
    primaryColor?: string;
    logoUrl?: string;
    welcomeMessage?: string;
    completionMessage?: string;
  };
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface FormTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  isSystem: boolean;
  sections: FormSection[];
  fields: FormField[];
  createdAt: string;
}

export interface Company {
  id: string;
  workspaceId: string;
  name: string;
  brandName?: string;
  industry?: string;
  businessType?: string;
  website?: string;
  contactPerson?: string;
  ownerName?: string;
  email?: string;
  phone?: string;
  country?: string;
  address?: string;
  notes?: string;
  tags: string[];
  assignedAdminId?: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CollectionMode =
  | 'single_respondent'
  | 'multiple_respondents'
  | 'restricted_invitation'
  | 'public_general'
  | 'internal_org';

export interface CollectionRequest {
  id: string;
  workspaceId: string;
  title: string;
  companyId?: string;
  formId: string;
  formVersion: number;
  mode: CollectionMode;
  respondentName?: string;
  respondentEmail?: string;
  respondentPhone?: string;
  instructions?: string;
  dueDate?: string;
  expiresAt?: string;
  requiresVerification: boolean;
  maxSubmissions: number;
  status: 'active' | 'paused' | 'completed' | 'expired';
  prefilledData?: Record<string, unknown>;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invitation {
  id: string;
  workspaceId: string;
  collectionRequestId: string;
  formId: string;
  companyId?: string;
  tokenHash: string;
  rawToken?: string; // Only held in memory/local demo; never exposed in public queries
  respondentEmail?: string;
  respondentName?: string;
  status: 'active' | 'opened' | 'started' | 'submitted' | 'revoked' | 'expired';
  expiresAt?: string;
  openedAt?: string;
  createdAt: string;
}

export type SubmissionStatus =
  | 'not_started'
  | 'in_progress'
  | 'submitted'
  | 'under_review'
  | 'corrections_requested'
  | 'resubmitted'
  | 'partially_approved'
  | 'approved'
  | 'rejected'
  | 'exported'
  | 'archived';

export interface UploadedFileMeta {
  id: string;
  submissionId: string;
  fieldId: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storagePath: string;
  downloadUrl?: string;
  category?: string;
  description?: string;
  isPublicApproved: boolean;
  uploadedAt: string;
  uploadedBy?: string;
}

export type FieldReviewStatus = 'pending' | 'approved' | 'rejected' | 'correction_required';

export interface FieldReviewRecord {
  fieldId: string;
  status: FieldReviewStatus;
  originalValue: unknown;
  proposedValue?: unknown;
  reviewNote?: string;
  exportApproved: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface CorrectionRequest {
  id: string;
  submissionId: string;
  workspaceId: string;
  requestedFieldIds: string[];
  adminComments: string;
  dueDate?: string;
  status: 'pending' | 'completed';
  createdBy: string;
  createdAt: string;
  completedAt?: string;
}

export interface Submission {
  id: string;
  referenceNumber: string;
  workspaceId: string;
  collectionRequestId?: string;
  invitationId?: string;
  companyId?: string;
  formId: string;
  formVersion: number;
  respondentName?: string;
  respondentEmail?: string;
  status: SubmissionStatus;
  completionPercentage: number;
  answers: Record<string, unknown>;
  responseStates: Record<string, FieldResponseState>;
  files: UploadedFileMeta[];
  reviews: Record<string, FieldReviewRecord>;
  correctionRequests: CorrectionRequest[];
  lastSavedAt?: string;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type TransformationType =
  | 'none'
  | 'trim'
  | 'uppercase'
  | 'lowercase'
  | 'to_number'
  | 'yes_no_to_boolean'
  | 'format_date_iso'
  | 'remove_empty';

export interface FieldMappingRule {
  id: string;
  sourceFieldId: string;
  targetJsonPath: string;
  transformation: TransformationType;
  defaultValue?: unknown;
  onlyIfApproved: boolean;
}

export interface MappingProfile {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  formId?: string;
  targetSchemaName: string;
  rules: FieldMappingRule[];
  preserveNulls: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MissingInfoItem {
  id: string;
  fieldId: string;
  fieldLabel: string;
  sectionId: string;
  sectionTitle: string;
  severity: 'critical' | 'important' | 'recommended' | 'optional';
  reason: string;
}

export interface AuditLog {
  id: string;
  workspaceId: string;
  actorId: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId: string;
  details?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  workspaceId: string;
  type:
    | 'collection_created'
    | 'invitation_created'
    | 'form_opened'
    | 'submission_completed'
    | 'correction_requested'
    | 'correction_submitted'
    | 'submission_approved'
    | 'export_completed';
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface WorkspaceSettings {
  workspaceId: string;
  appName: string;
  workspaceName: string;
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
  supportEmail?: string;
  privacyNotice?: string;
  footerText?: string;
  defaultLanguage: 'en' | 'hi' | 'mr';
  draftExpirationDays: number;
  dataRetentionDays: number;
}
