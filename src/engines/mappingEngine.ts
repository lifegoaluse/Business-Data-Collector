import {
  MappingProfile,
  Submission,
  TransformationType,
} from '@/types/domain';

export function applyTransformation(
  value: unknown,
  transformation: TransformationType
): unknown {
  if (value === undefined || value === null) return value;

  switch (transformation) {
    case 'trim':
      return typeof value === 'string' ? value.trim() : value;
    case 'uppercase':
      return typeof value === 'string' ? value.toUpperCase() : value;
    case 'lowercase':
      return typeof value === 'string' ? value.toLowerCase() : value;
    case 'to_number': {
      const n = Number(value);
      return Number.isNaN(n) ? null : n;
    }
    case 'yes_no_to_boolean': {
      const s = String(value).trim().toLowerCase();
      if (s === 'yes' || s === 'true' || s === '1') return true;
      if (s === 'no' || s === 'false' || s === '0') return false;
      return Boolean(value);
    }
    case 'format_date_iso': {
      const d = new Date(String(value));
      return Number.isNaN(d.getTime()) ? value : d.toISOString();
    }
    case 'remove_empty': {
      if (typeof value === 'string' && value.trim() === '') return undefined;
      if (Array.isArray(value) && value.length === 0) return undefined;
      return value;
    }
    case 'none':
    default:
      return value;
  }
}

export function setNestedValue(
  target: Record<string, unknown>,
  path: string,
  value: unknown
): void {
  const parts = path.split('.').filter(Boolean);
  if (parts.length === 0) return;

  let current: Record<string, unknown> = target;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    if (
      typeof current[key] !== 'object' ||
      current[key] === null ||
      Array.isArray(current[key])
    ) {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }
  current[parts[parts.length - 1]] = value;
}

export function executeMappingProfile(
  profile: MappingProfile,
  submission: Submission
): Record<string, unknown> {
  const output: Record<string, unknown> = {};

  for (const rule of profile.rules) {
    const review = submission.reviews[rule.sourceFieldId];
    if (rule.onlyIfApproved && review?.status !== 'approved') {
      continue;
    }

    let rawValue =
      review?.proposedValue !== undefined
        ? review.proposedValue
        : submission.answers[rule.sourceFieldId];

    // If it's a media field with files, map file references
    const fieldFiles = submission.files.filter(
      (f) => f.fieldId === rule.sourceFieldId
    );
    if (fieldFiles.length > 0 && (rawValue === undefined || rawValue === null)) {
      rawValue = fieldFiles.map((f) => ({
        fileName: f.fileName,
        mimeType: f.mimeType,
        sizeBytes: f.sizeBytes,
        storagePath: f.storagePath,
        isPublicApproved: f.isPublicApproved,
      }));
    }

    if (rawValue === undefined || rawValue === null || rawValue === '') {
      if (rule.defaultValue !== undefined) {
        rawValue = rule.defaultValue;
      } else if (!profile.preserveNulls) {
        continue;
      } else {
        rawValue = null;
      }
    }

    const transformed = applyTransformation(rawValue, rule.transformation);
    if (transformed === undefined && !profile.preserveNulls) {
      continue;
    }

    setNestedValue(output, rule.targetJsonPath, transformed ?? null);
  }

  return output;
}
