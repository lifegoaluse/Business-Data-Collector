import { ConditionGroup, ConditionRule, FormDefinition } from '@/types/domain';

function isEmptyValue(val: unknown): boolean {
  if (val === undefined || val === null) return true;
  if (typeof val === 'string') return val.trim().length === 0;
  if (Array.isArray(val)) return val.length === 0;
  if (typeof val === 'object') return Object.keys(val).length === 0;
  return false;
}

export function evaluateRule(rule: ConditionRule, answers: Record<string, unknown>): boolean {
  const actual = answers[rule.sourceFieldId];
  const expected = rule.value;

  switch (rule.operator) {
    case 'equals':
      return String(actual ?? '') === String(expected ?? '');
    case 'not_equals':
      return String(actual ?? '') !== String(expected ?? '');
    case 'contains':
      return String(actual ?? '')
        .toLowerCase()
        .includes(String(expected ?? '').toLowerCase());
    case 'greater_than': {
      const numA = Number(actual);
      const numB = Number(expected);
      return !Number.isNaN(numA) && !Number.isNaN(numB) && numA > numB;
    }
    case 'less_than': {
      const numA = Number(actual);
      const numB = Number(expected);
      return !Number.isNaN(numA) && !Number.isNaN(numB) && numA < numB;
    }
    case 'is_empty':
      return isEmptyValue(actual);
    case 'is_not_empty':
      return !isEmptyValue(actual);
    case 'includes_option':
      if (Array.isArray(actual)) {
        return actual.map(String).includes(String(expected ?? ''));
      }
      return String(actual ?? '') === String(expected ?? '');
    default:
      return true;
  }
}

export function evaluateConditionGroup(
  group: ConditionGroup | undefined,
  answers: Record<string, unknown>
): boolean {
  if (!group || group.rules.length === 0) return true;
  if (group.combinator === 'all') {
    return group.rules.every((r) => evaluateRule(r, answers));
  }
  return group.rules.some((r) => evaluateRule(r, answers));
}

export function detectCircularDependencies(form: FormDefinition): string[] {
  const errors: string[] = [];
  const adj = new Map<string, string[]>();

  for (const field of form.fields) {
    const deps: string[] = [];
    if (field.visibilityCondition) {
      deps.push(...field.visibilityCondition.rules.map((r) => r.sourceFieldId));
    }
    if (field.requiredCondition) {
      deps.push(...field.requiredCondition.rules.map((r) => r.sourceFieldId));
    }
    if (deps.length > 0) {
      adj.set(field.id, deps);
    }
  }

  const visited = new Set<string>();
  const stack = new Set<string>();

  function dfs(nodeId: string, path: string[]): boolean {
    if (stack.has(nodeId)) {
      errors.push(`Circular conditional dependency detected: ${[...path, nodeId].join(' -> ')}`);
      return true;
    }
    if (visited.has(nodeId)) return false;

    visited.add(nodeId);
    stack.add(nodeId);
    const neighbors = adj.get(nodeId) ?? [];
    for (const next of neighbors) {
      if (dfs(next, [...path, nodeId])) {
        return true;
      }
    }
    stack.delete(nodeId);
    return false;
  }

  for (const fieldId of adj.keys()) {
    if (!visited.has(fieldId)) {
      dfs(fieldId, []);
    }
  }

  return errors;
}
