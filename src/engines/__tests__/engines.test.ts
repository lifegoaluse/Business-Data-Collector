import { describe, expect, it } from 'vitest';
import {
  detectCircularDependencies,
  evaluateConditionGroup,
} from '../conditionalLogic';
import { executeMappingProfile } from '../mappingEngine';
import { analyzeMissingInformation } from '../missingInfoEngine';
import { validateFieldValue } from '../validationEngine';
import { sanitizeSpreadsheetCell, sanitizeZipPath } from '../exportEngine';
import { demoForms, demoMappingProfiles, demoSubmissions } from '@/data/demoData';

describe('Conditional Logic Engine', () => {
  it('evaluates equals and all/any combinators', () => {
    const group = {
      combinator: 'all' as const,
      rules: [
        { id: 'r1', sourceFieldId: 'has_gst', operator: 'equals' as const, value: 'yes' },
        { id: 'r2', sourceFieldId: 'employees', operator: 'greater_than' as const, value: 5 },
      ],
    };
    expect(evaluateConditionGroup(group, { has_gst: 'yes', employees: 10 })).toBe(true);
    expect(evaluateConditionGroup(group, { has_gst: 'no', employees: 10 })).toBe(false);
  });

  it('detects circular dependencies', () => {
    const form = {
      ...demoForms[0],
      fields: [
        {
          ...demoForms[0].fields[0],
          id: 'a',
          visibilityCondition: {
            combinator: 'all' as const,
            rules: [{ id: '1', sourceFieldId: 'b', operator: 'is_not_empty' as const }],
          },
        },
        {
          ...demoForms[0].fields[1],
          id: 'b',
          visibilityCondition: {
            combinator: 'all' as const,
            rules: [{ id: '2', sourceFieldId: 'a', operator: 'is_not_empty' as const }],
          },
        },
      ],
    };
    const errors = detectCircularDependencies(form);
    expect(errors.length).toBeGreaterThan(0);
  });
});

describe('JSON Schema Mapping Engine', () => {
  it('maps demo submission to target CMS JSON schema', () => {
    const mapped = executeMappingProfile(demoMappingProfiles[0], demoSubmissions[0]);
    expect((mapped.company as Record<string, unknown>).name).toBe('MYG Engineering');
    expect((mapped.company as Record<string, unknown>).establishedYear).toBe(2012);
    expect((mapped.business as Record<string, unknown>).gstin).toBe('27AAACM0000A1Z5');
  });
});

describe('Missing Information Engine', () => {
  it('detects missing required fields on incomplete submission', () => {
    const missing = analyzeMissingInformation(demoForms[0], demoSubmissions[1]);
    expect(missing.some((m) => m.severity === 'critical')).toBe(true);
  });
});

describe('Validation & Export Sanitization', () => {
  it('validates GSTIN format', () => {
    const field = demoForms[0].fields.find((f) => f.id === 'eng_gstin')!;
    expect(validateFieldValue(field, '27AAACM0000A1Z5', true)).toBeNull();
    expect(validateFieldValue(field, 'INVALID', true)).not.toBeNull();
  });

  it('prevents spreadsheet formula injection and ZIP path traversal', () => {
    expect(sanitizeSpreadsheetCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(sanitizeZipPath('../../etc/passwd')).not.toContain('..');
  });
});
