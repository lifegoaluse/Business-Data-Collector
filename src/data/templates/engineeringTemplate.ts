import { FormField, FormSection, FormTemplate } from '@/types/domain';

export const engineeringSections: FormSection[] = [
  { id: 'sec-identity', title: '1. Company Identity', description: 'Core company profile, history, mission, and leadership.', order: 1 },
  { id: 'sec-contact', title: '2. Contact Information', description: 'Official phone numbers, emails, addresses, and working hours.', order: 2 },
  { id: 'sec-legal', title: '3. Legal & Registration', description: 'Authorized business registration and tax compliance details.', order: 3 },
  { id: 'sec-manufacturing', title: '4. Manufacturing Capabilities', description: 'Processes, materials, fabrication, and production capacity.', order: 4 },
  { id: 'sec-machinery', title: '5. Machinery & Equipment', description: 'List your key machines, capacities, and specifications.', order: 5, repeatable: true },
  { id: 'sec-products', title: '6. Product Catalog', description: 'Products, SKUs, technical specifications, and datasheets.', order: 6, repeatable: true },
  { id: 'sec-services', title: '7. Services', description: 'Engineering, fabrication, or custom services offered.', order: 7, repeatable: true },
  { id: 'sec-industries', title: '8. Industries Served', description: 'Target industries, applications, and experience.', order: 8 },
  { id: 'sec-quality', title: '9. Quality & Certifications', description: 'ISO certifications, testing procedures, and compliance.', order: 9, repeatable: true },
  { id: 'sec-branding', title: '10. Branding & Company Identity', description: 'Logos, brand colors, fonts, and visual guidelines.', order: 10 },
  { id: 'sec-media', title: '11. Company Media', description: 'Factory, machinery, product photos, and introduction videos.', order: 11 },
  { id: 'sec-customers', title: '12. Customers & Projects', description: 'Approved customer names, case studies, and testimonials.', order: 12 },
  { id: 'sec-workflow', title: '13. Business & Sales Workflow', description: 'Enquiry, RFQ, quotation, order, dispatch, and payment terms.', order: 13 },
  { id: 'sec-documents', title: '14. Existing Business Documents', description: 'Sanitized letterhead, quotation, invoice, and brochure samples.', order: 14 },
  { id: 'sec-website', title: '15. Website Requirements', description: 'Website purpose, pages, catalog, RFQ, and SEO preferences.', order: 15 },
  { id: 'sec-additional', title: '16. Additional Information', description: 'Notes, future requirements, and questions for the team.', order: 16 },
  { id: 'sec-declaration', title: '17. Review & Declaration', description: 'Confirm accuracy and permitted use of supplied information.', order: 17 },
];

export const engineeringFields: FormField[] = [
  // Section 1: Company Identity
  { id: 'eng_company_name', name: 'registeredCompanyName', label: 'Registered Company Name', type: 'company_name', sectionId: 'sec-identity', order: 1, required: true, width: 'half', classification: 'public_company', jsonPath: 'company.legalName', includeInExport: true },
  { id: 'eng_brand_name', name: 'brandName', label: 'Brand Name', type: 'short_text', sectionId: 'sec-identity', order: 2, width: 'half', classification: 'public_company', jsonPath: 'company.name', includeInExport: true },
  { id: 'eng_legal_type', name: 'legalBusinessType', label: 'Legal Business Type', type: 'dropdown', sectionId: 'sec-identity', order: 3, width: 'half', options: [{ label: 'Private Limited', value: 'pvt_ltd' }, { label: 'Proprietorship', value: 'proprietorship' }, { label: 'Partnership', value: 'partnership' }, { label: 'LLP', value: 'llp' }], classification: 'public_company', jsonPath: 'company.legalType', includeInExport: true },
  { id: 'eng_est_year', name: 'establishedYear', label: 'Established Year', type: 'number', sectionId: 'sec-identity', order: 4, width: 'half', minValue: 1900, maxValue: 2030, classification: 'public_company', jsonPath: 'company.establishedYear', includeInExport: true },
  { id: 'eng_founder', name: 'founderName', label: 'Founder / Managing Director Name', type: 'contact_person', sectionId: 'sec-identity', order: 5, width: 'half', classification: 'public_company', jsonPath: 'company.founderName', includeInExport: true },
  { id: 'eng_employees', name: 'employeeCount', label: 'Number of Employees', type: 'number', sectionId: 'sec-identity', order: 6, width: 'half', classification: 'internal_business', jsonPath: 'company.employeeCount', includeInExport: true },
  { id: 'eng_tagline', name: 'tagline', label: 'Company Tagline', type: 'short_text', sectionId: 'sec-identity', order: 7, width: 'full', classification: 'public_company', jsonPath: 'company.tagline', includeInExport: true },
  { id: 'eng_short_intro', name: 'shortIntro', label: 'Short Company Introduction', type: 'long_text', sectionId: 'sec-identity', order: 8, required: true, width: 'full', classification: 'public_company', jsonPath: 'company.shortIntro', includeInExport: true },
  { id: 'eng_description', name: 'detailedDescription', label: 'Detailed Company Description', type: 'long_text', sectionId: 'sec-identity', order: 9, width: 'full', classification: 'public_company', jsonPath: 'company.description', includeInExport: true },
  { id: 'eng_mission', name: 'mission', label: 'Mission Statement', type: 'long_text', sectionId: 'sec-identity', order: 10, width: 'half', classification: 'public_company', jsonPath: 'company.mission', includeInExport: true },
  { id: 'eng_vision', name: 'vision', label: 'Vision Statement', type: 'long_text', sectionId: 'sec-identity', order: 11, width: 'half', classification: 'public_company', jsonPath: 'company.vision', includeInExport: true },
  { id: 'eng_usp', name: 'uniqueSellingPoints', label: 'Unique Selling Points (USPs)', type: 'long_text', sectionId: 'sec-identity', order: 12, width: 'full', classification: 'public_company', jsonPath: 'company.usp', includeInExport: true },

  // Section 2: Contact Information
  { id: 'eng_phone', name: 'officialPhone', label: 'Official Phone Number', type: 'phone', sectionId: 'sec-contact', order: 1, required: true, width: 'half', classification: 'public_company', jsonPath: 'contact.phone', includeInExport: true },
  { id: 'eng_whatsapp', name: 'whatsappNumber', label: 'WhatsApp Business Number', type: 'phone', sectionId: 'sec-contact', order: 2, width: 'half', classification: 'public_company', jsonPath: 'contact.whatsapp', includeInExport: true },
  { id: 'eng_email', name: 'officialEmail', label: 'Official Email', type: 'email', sectionId: 'sec-contact', order: 3, required: true, width: 'half', classification: 'public_company', jsonPath: 'contact.email', includeInExport: true },
  { id: 'eng_sales_email', name: 'salesEmail', label: 'Sales / RFQ Email', type: 'email', sectionId: 'sec-contact', order: 4, width: 'half', classification: 'public_company', jsonPath: 'contact.salesEmail', includeInExport: true },
  { id: 'eng_reg_address', name: 'registeredAddress', label: 'Registered Office Address', type: 'registered_address', sectionId: 'sec-contact', order: 5, required: true, width: 'full', classification: 'public_company', jsonPath: 'contact.address', includeInExport: true },
  { id: 'eng_factory_address', name: 'factoryAddress', label: 'Factory / Plant Address', type: 'business_address', sectionId: 'sec-contact', order: 6, width: 'full', classification: 'public_company', jsonPath: 'contact.factoryAddress', includeInExport: true },
  { id: 'eng_maps_link', name: 'googleMapsLink', label: 'Google Maps Location Link', type: 'url', sectionId: 'sec-contact', order: 7, width: 'half', classification: 'public_company', jsonPath: 'contact.mapsLink', includeInExport: true },
  { id: 'eng_working_hours', name: 'workingHours', label: 'Working Days & Hours', type: 'short_text', sectionId: 'sec-contact', order: 8, width: 'half', placeholder: 'e.g. Mon-Sat, 9:00 AM - 6:00 PM', classification: 'public_company', jsonPath: 'contact.workingHours', includeInExport: true },

  // Section 3: Legal & Registration
  { id: 'eng_has_gst', name: 'hasGstRegistration', label: 'Is GST Registration Applicable?', type: 'yes_no', sectionId: 'sec-legal', order: 1, width: 'half', classification: 'internal_business', includeInExport: false },
  { id: 'eng_gstin', name: 'gstin', label: 'GSTIN', type: 'gstin', sectionId: 'sec-legal', order: 2, width: 'half', classification: 'confidential', jsonPath: 'business.gstin', includeInExport: true, visibilityCondition: { combinator: 'all', rules: [{ id: 'r1', sourceFieldId: 'eng_has_gst', operator: 'equals', value: 'yes' }] } },
  { id: 'eng_cin', name: 'cin', label: 'CIN (Corporate Identity Number)', type: 'cin', sectionId: 'sec-legal', order: 3, width: 'half', classification: 'confidential', jsonPath: 'business.cin', includeInExport: true },
  { id: 'eng_udyam', name: 'udyamNumber', label: 'Udyam Registration Number', type: 'udyam', sectionId: 'sec-legal', order: 4, width: 'half', classification: 'confidential', jsonPath: 'business.udyam', includeInExport: true },
  { id: 'eng_reg_certs', name: 'registrationCertificates', label: 'Registration Certificates (Private)', type: 'multi_document', sectionId: 'sec-legal', order: 5, width: 'full', allowedFileTypes: ['.pdf', '.jpg', '.png'], maxFileSizeMB: 10, classification: 'restricted_documents', includeInExport: true },

  // Section 4: Manufacturing Capabilities
  { id: 'eng_mfg_processes', name: 'manufacturingProcesses', label: 'Manufacturing Processes', type: 'multi_select', sectionId: 'sec-manufacturing', order: 1, width: 'full', options: [{ label: 'CNC Machining', value: 'cnc' }, { label: 'Sheet Metal Fabrication', value: 'sheet_metal' }, { label: 'Welding & Assembly', value: 'welding' }, { label: 'Casting & Forging', value: 'casting' }, { label: 'Surface Finishing', value: 'finishing' }], classification: 'public_company', jsonPath: 'business.manufacturingCapabilities', includeInExport: true },
  { id: 'eng_materials', name: 'materialCapabilities', label: 'Material Capabilities', type: 'short_text', sectionId: 'sec-manufacturing', order: 2, width: 'half', placeholder: 'e.g. Mild Steel, SS 304/316, Aluminum', classification: 'public_company', jsonPath: 'business.materials', includeInExport: true },
  { id: 'eng_capacity', name: 'productionCapacity', label: 'Monthly Production Capacity', type: 'short_text', sectionId: 'sec-manufacturing', order: 3, width: 'half', classification: 'public_company', jsonPath: 'business.productionCapacity', includeInExport: true },
  { id: 'eng_made_to_order', name: 'madeToOrder', label: 'Custom / Made-to-Order Manufacturing?', type: 'yes_no', sectionId: 'sec-manufacturing', order: 4, width: 'half', classification: 'public_company', jsonPath: 'business.madeToOrder', includeInExport: true },

  // Section 5: Machinery & Equipment
  { id: 'eng_machinery_list', name: 'machineryList', label: 'Machinery & Equipment Records', type: 'repeatable_group', sectionId: 'sec-machinery', order: 1, width: 'full', classification: 'public_company', jsonPath: 'machinery', includeInExport: true, subFields: [
    { id: 'm_name', name: 'machineName', label: 'Machine Name', type: 'short_text', required: true, placeholder: 'e.g. CNC Turning Center' },
    { id: 'm_cat', name: 'category', label: 'Category', type: 'short_text', placeholder: 'e.g. Machining / Fabrication' },
    { id: 'm_qty', name: 'quantity', label: 'Quantity', type: 'number', placeholder: 'e.g. 2' },
    { id: 'm_cap', name: 'capacity', label: 'Capacity / Specs', type: 'short_text', placeholder: 'e.g. Max Dia 300mm, 5-Axis' },
  ] },

  // Section 6: Product Catalog
  { id: 'eng_products_list', name: 'productsList', label: 'Product Catalog Entries', type: 'repeatable_group', sectionId: 'sec-products', order: 1, width: 'full', classification: 'public_company', jsonPath: 'products', includeInExport: true, subFields: [
    { id: 'p_name', name: 'productName', label: 'Product Name', type: 'short_text', required: true, placeholder: 'e.g. Hydraulic Cylinder / Precision Shaft' },
    { id: 'p_sku', name: 'sku', label: 'SKU / Product Code (Stock Keeping Unit — unique product ID, optional)', type: 'short_text', placeholder: 'e.g. PRD-001 (leave blank if you do not use product codes)' },
    { id: 'p_cat', name: 'category', label: 'Category', type: 'short_text', placeholder: 'e.g. Industrial Valves / Fasteners' },
    { id: 'p_desc', name: 'description', label: 'Short Description & Specs', type: 'long_text', placeholder: 'e.g. Material (SS 304), dimensions, capacity, applications' },
  ] },
  { id: 'eng_product_images', name: 'productImages', label: 'Product Photographs', type: 'multi_image', sectionId: 'sec-products', order: 2, width: 'half', allowedFileTypes: ['.jpg', '.png', '.webp'], classification: 'public_company', includeInExport: true },
  { id: 'eng_product_datasheets', name: 'productDatasheets', label: 'Technical Datasheets & Brochures', type: 'multi_document', sectionId: 'sec-products', order: 3, width: 'half', allowedFileTypes: ['.pdf'], classification: 'public_company', includeInExport: true },

  // Section 7: Services
  { id: 'eng_services_desc', name: 'servicesOffered', label: 'Services Offered & Process', type: 'long_text', sectionId: 'sec-services', order: 1, width: 'full', classification: 'public_company', jsonPath: 'services', includeInExport: true },

  // Section 8: Industries Served
  { id: 'eng_industries', name: 'industriesServed', label: 'Industries Served', type: 'multi_select', sectionId: 'sec-industries', order: 1, width: 'full', options: [{ label: 'Automotive', value: 'automotive' }, { label: 'Aerospace', value: 'aerospace' }, { label: 'Construction & Infrastructure', value: 'construction' }, { label: 'Energy & Power', value: 'energy' }, { label: 'Pharmaceuticals', value: 'pharma' }, { label: 'Food & Beverage', value: 'food' }], classification: 'public_company', jsonPath: 'business.industriesServed', includeInExport: true },

  // Section 9: Quality & Certifications
  { id: 'eng_cert_name', name: 'certifications', label: 'Quality Certifications (e.g. ISO 9001:2015)', type: 'short_text', sectionId: 'sec-quality', order: 1, width: 'half', classification: 'public_company', jsonPath: 'certifications', includeInExport: true },
  { id: 'eng_cert_files', name: 'certificationFiles', label: 'Certificate Documents', type: 'multi_document', sectionId: 'sec-quality', order: 2, width: 'half', allowedFileTypes: ['.pdf', '.jpg', '.png'], classification: 'public_company', includeInExport: true },

  // Section 10: Branding
  { id: 'eng_logo_primary', name: 'primaryLogo', label: 'Primary Company Logo', type: 'logo_upload', sectionId: 'sec-branding', order: 1, width: 'half', allowedFileTypes: ['.png', '.svg', '.jpg', '.webp'], classification: 'public_company', jsonPath: 'branding.logo', includeInExport: true },
  { id: 'eng_primary_color', name: 'primaryColor', label: 'Primary Brand Color', type: 'color_picker', sectionId: 'sec-branding', order: 2, width: 'half', defaultValue: '#1e40af', classification: 'public_company', jsonPath: 'branding.primaryColor', includeInExport: true },
  { id: 'eng_secondary_color', name: 'secondaryColor', label: 'Secondary Brand Color', type: 'color_picker', sectionId: 'sec-branding', order: 3, width: 'half', defaultValue: '#0f172a', classification: 'public_company', jsonPath: 'branding.secondaryColor', includeInExport: true },

  // Section 11: Company Media
  { id: 'eng_factory_photos', name: 'factoryPhotos', label: 'Factory & Infrastructure Photos', type: 'multi_image', sectionId: 'sec-media', order: 1, width: 'half', allowedFileTypes: ['.jpg', '.png', '.webp'], classification: 'public_company', includeInExport: true },
  { id: 'eng_intro_video', name: 'introVideo', label: 'Company Introduction Video URL', type: 'external_media_url', sectionId: 'sec-media', order: 2, width: 'half', classification: 'public_company', includeInExport: true },

  // Section 12: Customers & Projects
  { id: 'eng_approved_customers', name: 'approvedCustomers', label: 'Approved Customer Names & Projects', type: 'long_text', sectionId: 'sec-customers', order: 1, width: 'full', classification: 'public_company', includeInExport: true },

  // Section 13: Business & Sales Workflow
  { id: 'eng_rfq_workflow', name: 'rfqWorkflow', label: 'Enquiry, RFQ & Quotation Workflow', type: 'long_text', sectionId: 'sec-workflow', order: 1, width: 'full', classification: 'internal_business', includeInExport: true },
  { id: 'eng_payment_terms', name: 'paymentTerms', label: 'Standard Payment Terms', type: 'short_text', sectionId: 'sec-workflow', order: 2, width: 'full', classification: 'internal_business', includeInExport: true },

  // Section 14: Existing Business Documents
  { id: 'eng_letterhead', name: 'letterheadSample', label: 'Sanitized Company Letterhead / Brochure', type: 'multi_document', sectionId: 'sec-documents', order: 1, width: 'full', allowedFileTypes: ['.pdf', '.docx'], classification: 'internal_business', includeInExport: true },

  // Section 15: Website Requirements
  { id: 'eng_existing_website', name: 'existingWebsite', label: 'Existing Website URL (if any)', type: 'url', sectionId: 'sec-website', order: 1, width: 'half', classification: 'public_company', includeInExport: true },
  { id: 'eng_website_goals', name: 'websiteGoals', label: 'Website Purpose & Required Pages', type: 'long_text', sectionId: 'sec-website', order: 2, width: 'full', classification: 'internal_business', includeInExport: true },

  // Section 16: Additional Information
  { id: 'eng_additional_notes', name: 'additionalNotes', label: 'Additional Notes & Questions', type: 'long_text', sectionId: 'sec-additional', order: 1, width: 'full', classification: 'internal_business', includeInExport: true },

  // Section 17: Review & Declaration
  { id: 'eng_accuracy_confirm', name: 'accuracyConfirmed', label: 'I confirm that all provided information is accurate and authorized for use.', type: 'consent_checkbox', sectionId: 'sec-declaration', order: 1, required: true, width: 'full', classification: 'internal_business', includeInExport: true },
];

export const engineeringTemplate: FormTemplate = {
  id: 'tpl-engineering-manufacturing',
  name: 'Engineering & Manufacturing Company',
  category: 'Manufacturing',
  description: 'Complete 17-section company information collection template suitable for engineering & manufacturing businesses.',
  isSystem: true,
  sections: engineeringSections,
  fields: engineeringFields,
  createdAt: '2026-01-01T00:00:00.000Z',
};
