import { FormTemplate } from '@/types/domain';
import { engineeringTemplate } from './engineeringTemplate';

function makeSimpleTemplate(
  id: string,
  name: string,
  category: string,
  description: string,
  extraFields: FormTemplate['fields'] = []
): FormTemplate {
  return {
    id,
    name,
    category,
    description,
    isSystem: true,
    sections: [
      { id: `${id}-s1`, title: 'Basic Information', order: 1 },
      { id: `${id}-s2`, title: 'Details & Requirements', order: 2 },
    ],
    fields: [
      {
        id: `${id}-f1`,
        name: 'companyName',
        label: 'Company / Organization Name',
        type: 'company_name',
        sectionId: `${id}-s1`,
        order: 1,
        required: true,
        width: 'half',
        classification: 'public_company',
        jsonPath: 'company.name',
        includeInExport: true,
      },
      {
        id: `${id}-f2`,
        name: 'contactEmail',
        label: 'Official Email',
        type: 'email',
        sectionId: `${id}-s1`,
        order: 2,
        required: true,
        width: 'half',
        classification: 'public_company',
        jsonPath: 'contact.email',
        includeInExport: true,
      },
      ...extraFields,
    ],
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

export const SYSTEM_TEMPLATES: FormTemplate[] = [
  engineeringTemplate,
  makeSimpleTemplate('tpl-general-business', 'General Business Information', 'General', 'Standard business profile, contact, and registration collection.'),
  makeSimpleTemplate('tpl-website-dev', 'Website Development Requirements', 'Digital', 'Collect website goals, pages, branding, and functional requirements.', [
    { id: 'tpl-web-f3', name: 'websitePurpose', label: 'Primary Website Purpose', type: 'dropdown', sectionId: 'tpl-website-dev-s2', order: 1, options: [{ label: 'Lead Generation', value: 'leads' }, { label: 'E-commerce', value: 'ecommerce' }, { label: 'Corporate Portfolio', value: 'portfolio' }], classification: 'internal_business', includeInExport: true },
  ]),
  makeSimpleTemplate('tpl-ecommerce', 'E-commerce Business', 'Retail', 'Product catalog, payment gateways, and shipping workflow.'),
  makeSimpleTemplate('tpl-service-company', 'Service-Based Company', 'Services', 'Service offerings, SLAs, and client onboarding details.'),
  makeSimpleTemplate('tpl-construction', 'Construction Company', 'Construction', 'Projects, safety certifications, and equipment inventory.'),
  makeSimpleTemplate('tpl-it-software', 'IT and Software Company', 'Technology', 'Tech stack, SaaS products, and security compliance.'),
  makeSimpleTemplate('tpl-restaurant', 'Restaurant and Hospitality', 'Hospitality', 'Menu items, locations, FSSAI/hygiene certs, and booking links.'),
  makeSimpleTemplate('tpl-customer-onboarding', 'Customer Onboarding', 'Operations', 'New customer KYC, billing, and primary contact setup.'),
  makeSimpleTemplate('tpl-vendor-registration', 'Vendor Registration', 'Procurement', 'Vendor compliance, GSTIN, bank details, and product categories.'),
  makeSimpleTemplate('tpl-employee-onboarding', 'Employee Onboarding', 'HR', 'Authorized employee contact, emergency info, and role setup.'),
  makeSimpleTemplate('tpl-product-info', 'Product Information Collection', 'Catalog', 'Detailed SKU, dimensions, pricing, and datasheet collection.'),
  makeSimpleTemplate('tpl-project-req', 'Project Requirements Collection', 'Projects', 'Scope, milestones, deliverables, and stakeholder sign-off.'),
  {
    id: 'tpl-blank',
    name: 'Custom Blank Form',
    category: 'Custom',
    description: 'Start from scratch with an empty canvas.',
    isSystem: true,
    sections: [{ id: 'sec-1', title: 'Section 1', order: 1 }],
    fields: [],
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];
