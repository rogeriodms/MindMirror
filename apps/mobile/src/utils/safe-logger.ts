const SENSITIVE_KEYS = ['body', 'entryText', 'transcript', 'content', 'text', 'pin'];

function redactValue(key: string, value: unknown): unknown {
  if (SENSITIVE_KEYS.some((k) => key.toLowerCase().includes(k))) {
    return '[redacted]';
  }
  if (typeof value === 'string' && value.length > 80) {
    return `[string:${value.length}chars]`;
  }
  return value;
}

export function safeLog(message: string, meta?: Record<string, unknown>): void {
  if (process.env.NODE_ENV === 'test') return;
  const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';
  if (!isDev) return;
  if (!meta) {
    console.log(`[MindMirror] ${message}`);
    return;
  }
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    safe[key] = redactValue(key, value);
  }
  console.log(`[MindMirror] ${message}`, safe);
}

export function safeError(message: string, error?: unknown): void {
  if (process.env.NODE_ENV === 'test') return;
  const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';
  if (!isDev) return;
  console.error(`[MindMirror] ${message}`, error instanceof Error ? error.message : error);
}
