import {
  FormDefinition,
  MissingInfoItem,
  Submission,
} from '@/types/domain';
import { evaluateConditionGroup } from './conditionalLogic';

export function analyzeMissingInformation(
  form: FormDefinition,
  submission: Submission
): MissingInfoItem[] {
  const items: MissingInfoItem[] = [];
  const sectionMap = new Map(form.sections.map((s) => [s.id, s]));

  for (const field of form.fields) {
    if (
      field.type === 'section_heading' ||
      field.type === 'info_block' ||
      field.type === 'divider' ||
      field.type === 'hidden_metadata'
    ) {
      continue;
    }

    const section = sectionMap.get(field.sectionId);
    if (section && !evaluateConditionGroup(section.visibilityCondition, submission.answers)) {
      continue;
    }
    if (!evaluateConditionGroup(field.visibilityCondition, submission.answers)) {
      continue;
    }

    const responseState = submission.responseStates[field.id] ?? 'answered';
    if (responseState === 'not_applicable') {
      continue;
    }

    const value = submission.answers[field.id];
    const isMediaField = [
      'single_image',
      'multi_image',
      'document_upload',
      'multi_document',
      'video_upload',
      'audio_upload',
      'logo_upload',
    ].includes(field.type);

    const hasFiles = submission.files.some((f) => f.fieldId === field.id);
    const isEmpty = isMediaField
      ? !hasFiles && (!value || (Array.isArray(value) && value.length === 0))
      : value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0);

    const isConditionallyRequired =
      field.requiredCondition &&
      evaluateConditionGroup(field.requiredCondition, submission.answers);
    const isRequired = Boolean(field.required || isConditionallyRequired);

    if (responseState === 'will_provide_later' || responseState === 'unavailable') {
      items.push({
        id: `missing-${field.id}`,
        fieldId: field.id,
        fieldLabel: field.label,
        sectionId: field.sectionId,
        sectionTitle: section?.title ?? 'General',
        severity: isRequired ? 'important' : 'recommended',
        reason:
          responseState === 'will_provide_later'
            ? 'Respondent marked as "Will provide later"'
            : 'Respondent marked as "Information unavailable"',
      });
      continue;
    }

    if (isEmpty) {
      if (isRequired) {
        items.push({
          id: `missing-${field.id}`,
          fieldId: field.id,
          fieldLabel: field.label,
          sectionId: field.sectionId,
          sectionTitle: section?.title ?? 'General',
          severity: 'critical',
          reason: isMediaField
            ? 'Required supporting document/media is missing'
            : 'Required field is empty',
        });
      } else if (field.classification === 'public_company') {
        items.push({
          id: `missing-${field.id}`,
          fieldId: field.id,
          fieldLabel: field.label,
          sectionId: field.sectionId,
          sectionTitle: section?.title ?? 'General',
          severity: 'recommended',
          reason: 'Recommended public company information is empty',
        });
      }
    }
  }

  return items;
}

export function calculateCompletionPercentage(
  form: FormDefinition,
  answers: Record<string, unknown>,
  responseStates: Record<string, string>,
  fileFieldIds: Set<string>
): number {
  const inputFields = form.fields.filter(
    (f) =>
      f.type !== 'section_heading' &&
      f.type !== 'info_block' &&
      f.type !== 'divider' &&
      f.type !== 'hidden_metadata' &&
      evaluateConditionGroup(f.visibilityCondition, answers)
  );

  if (inputFields.length === 0) return 100;

  let completed = 0;
  for (const field of inputFields) {
    const state = responseStates[field.id];
    if (state && state !== 'answered') {
      completed += 1;
      continue;
    }
    const val = answers[field.id];
    const hasVal =
      fileFieldIds.has(field.id) ||
      (val !== undefined &&
        val !== null &&
        !(typeof val === 'string' && val.trim() === '') &&
        !(Array.isArray(val) && val.length === 0));
    if (hasVal) completed += 1;
  }

  return Math.round((completed / inputFields.length) * 100);
}
