import { detectCrisis } from './crisis-keywords.js';
import { containsForbiddenLanguage, ensureInsightPrefix } from './language-rules.js';

export interface SafetyResult {
  safe: boolean;
  crisis: boolean;
  sanitizedText?: string;
  reason?: 'forbidden_language' | 'crisis_detected';
}

export function validateUserInput(text: string, locale: string): SafetyResult {
  const crisis = detectCrisis(text, locale);
  if (crisis) {
    return { safe: false, crisis: true, reason: 'crisis_detected' };
  }
  return { safe: true, crisis: false };
}

export function validateInsight(text: string, locale: string): SafetyResult {
  const crisis = detectCrisis(text, locale);
  if (crisis) {
    return { safe: false, crisis: true, reason: 'crisis_detected' };
  }

  if (containsForbiddenLanguage(text, locale)) {
    return { safe: false, crisis: false, reason: 'forbidden_language' };
  }

  return {
    safe: true,
    crisis: false,
    sanitizedText: ensureInsightPrefix(text, locale),
  };
}
