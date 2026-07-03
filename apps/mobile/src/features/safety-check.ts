import { validateUserInput, detectCrisis } from '@mindmirror/core/safety';
import { router } from 'expo-router';

export interface SafetyCheckResult {
  allowed: boolean;
  crisis: boolean;
}

export function checkEntrySafety(text: string, locale: string): SafetyCheckResult {
  const inputCheck = validateUserInput(text, locale);
  if (!inputCheck.safe && inputCheck.crisis) {
    return { allowed: false, crisis: true };
  }
  const crisis = detectCrisis(text, locale);
  if (crisis) {
    return { allowed: false, crisis: true };
  }
  return { allowed: true, crisis: false };
}

export function navigateToCrisisScreen(): void {
  router.push('/crisis');
}
