import { FormField } from '@/types/domain';

export function validateFieldValue(
  field: FormField,
  value: unknown,
  isRequired: boolean
): string | null {
  const isEmpty =
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0);

  if (isRequired && isEmpty) {
    return field.customValidationMessage || `${field.label} is required.`;
  }

  if (isEmpty) return null;

  const strVal = String(value).trim();

  if (field.minLength !== undefined && strVal.length < field.minLength) {
    return `${field.label} must be at least ${field.minLength} characters.`;
  }
  if (field.maxLength !== undefined && strVal.length > field.maxLength) {
    return `${field.label} must be at most ${field.maxLength} characters.`;
  }

  if (
    field.type === 'number' ||
    field.type === 'decimal' ||
    field.type === 'currency' ||
    field.type === 'percentage'
  ) {
    const num = Number(value);
    if (Number.isNaN(num)) {
      return `${field.label} must be a valid number.`;
    }
    if (field.minValue !== undefined && num < field.minValue) {
      return `${field.label} must be at least ${field.minValue}.`;
    }
    if (field.maxValue !== undefined && num > field.maxValue) {
      return `${field.label} must be at most ${field.maxValue}.`;
    }
  }

  if (field.type === 'email') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(strVal)) {
      return `Please enter a valid email address.`;
    }
  }

  if (field.type === 'url') {
    try {
      new URL(strVal.startsWith('http') ? strVal : `https://${strVal}`);
    } catch {
      return `Please enter a valid URL.`;
    }
  }

  if (field.type === 'gstin') {
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstinRegex.test(strVal.toUpperCase())) {
      return `Please enter a valid 15-character GSTIN.`;
    }
  }

  return null;
}
