import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import JSZip from 'jszip';
import {
  Company,
  FormDefinition,
  MappingProfile,
  Submission,
} from '@/types/domain';
import { executeMappingProfile } from './mappingEngine';
import { analyzeMissingInformation } from './missingInfoEngine';

// Prevent CSV/Excel formula injection
export function sanitizeSpreadsheetCell(value: unknown): string {
  if (value === undefined || value === null) return '';
  let str = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return str;
}

export function sanitizeZipPath(name: string): string {
  return name
    .replace(/\.\./g, '')
    .replace(/[<>:"/\\|?*]/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'item';
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportSubmissionJSON(
  submission: Submission,
  mode: 'raw' | 'approved' | 'mapped',
  profile?: MappingProfile
): string {
  let payload: unknown;
  if (mode === 'raw') {
    payload = {
      referenceNumber: submission.referenceNumber,
      status: submission.status,
      submittedAt: submission.submittedAt,
      answers: submission.answers,
      responseStates: submission.responseStates,
      files: submission.files,
    };
  } else if (mode === 'approved') {
    const approvedAnswers: Record<string, unknown> = {};
    for (const [fieldId, review] of Object.entries(submission.reviews)) {
      if (review.status === 'approved' && review.exportApproved) {
        approvedAnswers[fieldId] =
          review.proposedValue !== undefined
            ? review.proposedValue
            : submission.answers[fieldId];
      }
    }
    payload = {
      referenceNumber: submission.referenceNumber,
      approvedAt: new Date().toISOString(),
      approvedData: approvedAnswers,
    };
  } else {
    if (!profile) {
      throw new Error('Mapping profile is required for mapped JSON export.');
    }
    payload = executeMappingProfile(profile, submission);
  }

  return JSON.stringify(payload, null, 2);
}

export function exportSubmissionExcel(
  form: FormDefinition,
  submission: Submission,
  company?: Company
): Blob {
  const wb = XLSX.utils.book_new();

  // Group fields by section
  for (const section of form.sections) {
    const sectionFields = form.fields.filter((f) => f.sectionId === section.id);
    if (sectionFields.length === 0) continue;

    const rows = sectionFields.map((f) => ({
      'Field ID': sanitizeSpreadsheetCell(f.id),
      Label: sanitizeSpreadsheetCell(f.label),
      Value: sanitizeSpreadsheetCell(submission.answers[f.id]),
      State: sanitizeSpreadsheetCell(submission.responseStates[f.id] ?? 'answered'),
      'Review Status': sanitizeSpreadsheetCell(
        submission.reviews[f.id]?.status ?? 'pending'
      ),
      Classification: sanitizeSpreadsheetCell(f.classification),
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const sheetName = sanitizeZipPath(section.title).slice(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  // Missing Information sheet
  const missing = analyzeMissingInformation(form, submission);
  const missingRows = missing.map((m) => ({
    Severity: sanitizeSpreadsheetCell(m.severity),
    Section: sanitizeSpreadsheetCell(m.sectionTitle),
    Field: sanitizeSpreadsheetCell(m.fieldLabel),
    Reason: sanitizeSpreadsheetCell(m.reason),
  }));
  const wsMissing = XLSX.utils.json_to_sheet(
    missingRows.length > 0 ? missingRows : [{ Status: 'No missing information detected' }]
  );
  XLSX.utils.book_append_sheet(wb, wsMissing, 'Missing Information');

  // File Inventory sheet
  const fileRows = submission.files.map((f) => ({
    'File Name': sanitizeSpreadsheetCell(f.fileName),
    'Field ID': sanitizeSpreadsheetCell(f.fieldId),
    Type: sanitizeSpreadsheetCell(f.mimeType),
    'Size (Bytes)': f.sizeBytes,
    'Public Approved': f.isPublicApproved ? 'Yes' : 'No',
  }));
  const wsFiles = XLSX.utils.json_to_sheet(
    fileRows.length > 0 ? fileRows : [{ Status: 'No files uploaded' }]
  );
  XLSX.utils.book_append_sheet(wb, wsFiles, 'File Inventory');

  const wbOut = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  void company;
  return new Blob([wbOut], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

export function exportSubmissionCSV(
  form: FormDefinition,
  submission: Submission
): string {
  const headers = ['Section', 'Field ID', 'Label', 'Value', 'State', 'Review Status'];
  const sectionMap = new Map(form.sections.map((s) => [s.id, s.title]));
  const lines = [headers.join(',')];

  for (const field of form.fields) {
    const row = [
      sanitizeSpreadsheetCell(sectionMap.get(field.sectionId) ?? ''),
      sanitizeSpreadsheetCell(field.id),
      sanitizeSpreadsheetCell(field.label),
      sanitizeSpreadsheetCell(submission.answers[field.id]),
      sanitizeSpreadsheetCell(submission.responseStates[field.id] ?? 'answered'),
      sanitizeSpreadsheetCell(submission.reviews[field.id]?.status ?? 'pending'),
    ].map((cell) => `"${cell.replace(/"/g, '""')}"`);
    lines.push(row.join(','));
  }

  return lines.join('\n');
}

export function exportSubmissionPDF(
  form: FormDefinition,
  submission: Submission,
  company?: Company
): Blob {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(company?.name || form.title, 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(
    `Reference: ${submission.referenceNumber} | Status: ${submission.status} | Completion: ${submission.completionPercentage}%`,
    14,
    25
  );

  let yPos = 32;
  for (const section of form.sections) {
    const sectionFields = form.fields.filter(
      (f) =>
        f.sectionId === section.id &&
        f.type !== 'divider' &&
        f.type !== 'section_heading'
    );
    if (sectionFields.length === 0) continue;

    const body = sectionFields.map((f) => [
      f.label,
      sanitizeSpreadsheetCell(submission.answers[f.id]) ||
        `(${submission.responseStates[f.id] ?? 'Not provided'})`,
      submission.reviews[f.id]?.status ?? 'pending',
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [[section.title, 'Submitted Value', 'Review']],
      body,
      theme: 'grid',
      headStyles: { fillColor: [30, 64, 175] },
      styles: { fontSize: 8, cellPadding: 2 },
      margin: { left: 14, right: 14 },
    });

    // @ts-expect-error jspdf-autotable attaches lastAutoTable
    yPos = (doc.lastAutoTable?.finalY ?? yPos) + 8;
    if (yPos > 260) {
      doc.addPage();
      yPos = 20;
    }
  }

  return doc.output('blob');
}

export async function exportSubmissionZIP(
  form: FormDefinition,
  submission: Submission,
  company?: Company,
  profile?: MappingProfile
): Promise<Blob> {
  const zip = new JSZip();
  const rootName = sanitizeZipPath(company?.name || submission.referenceNumber);
  const root = zip.folder(rootName);
  if (!root) throw new Error('Failed to create ZIP root folder');

  // Add section folders
  form.sections.forEach((sec, idx) => {
    const prefix = String(idx + 1).padStart(2, '0');
    const folderName = `${prefix}-${sanitizeZipPath(sec.title)}`;
    const secFolder = root.folder(folderName);
    if (secFolder) {
      const secFields = form.fields.filter((f) => f.sectionId === sec.id);
      const secData: Record<string, unknown> = {};
      for (const f of secFields) {
        if (submission.answers[f.id] !== undefined) {
          secData[f.name] = submission.answers[f.id];
        }
      }
      secFolder.file('section-data.json', JSON.stringify(secData, null, 2));
    }
  });

  // Add reports at root
  root.file('submission-report.json', exportSubmissionJSON(submission, 'raw'));
  if (profile) {
    root.file('cms-mapped-data.json', exportSubmissionJSON(submission, 'mapped', profile));
  }
  root.file('submission-report.pdf', exportSubmissionPDF(form, submission, company));
  root.file('submission-workbook.xlsx', exportSubmissionExcel(form, submission, company));
  root.file(
    'file-manifest.json',
    JSON.stringify(submission.files, null, 2)
  );
  root.file(
    'README.txt',
    `Business Data Collector Export Package\nReference: ${submission.referenceNumber}\nCompany: ${company?.name ?? 'N/A'}\nGenerated: ${new Date().toISOString()}\n`
  );

  return zip.generateAsync({ type: 'blob' });
}
