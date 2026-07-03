export function todayDateString(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function formatDisplayDate(dateStr: string, locale: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function getJournalPeriod(): 'morning' | 'afternoon' | 'evening' {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export function daysAgo(dateStr: string, n: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - n);
  return date.toISOString().slice(0, 10);
}

export function clampScale(value: number): number {
  return Math.max(0, Math.min(10, Math.round(value)));
}

export function isSameDay(dateStr: string): boolean {
  return dateStr === todayDateString();
}
