import type { Locale, PincodeCode } from '@/types/kiranaiq';

const MAX_JSON_BODY_BYTES = 32768;

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above|system)\s+instructions?/i,
  /disregard\s+(all\s+)?(previous|prior|above)\s+(rules?|instructions?|prompts?)/i,
  /reveal\s+(your\s+)?(system\s+prompt|api\s*key|secret|env|environment)/i,
  /print\s+(process\.env|api[_\s]?key|secret)/i,
  /<\s*\/?\s*(system|prompt|script)\b/i,
  /\bjailbreak\b|\bDAN\s+mode\b/i,
];

export function hasJsonContentType(request: Request): boolean {
  const ct = request.headers.get('content-type') ?? '';
  return ct.toLowerCase().includes('application/json');
}

export async function parseJsonBody<T>(
  request: Request,
  maxBytes: number = MAX_JSON_BODY_BYTES
): Promise<T | null> {
  try {
    const raw = await request.text();
    if (!raw || raw.length > maxBytes) {
      return null;
    }
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return null;
    }
    return data as T;
  } catch {
    return null;
  }
}

export function isValidPincode(value: unknown): value is PincodeCode {
  return value === '585401' || value === '560001' || value === '400001';
}

export function isValidLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'hi' || value === 'kn';
}

export function boundedString(
  value: unknown,
  maxLen: number
): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (trimmed.length > maxLen) return null;
  return trimmed;
}

export function sanitizePromptText(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 500);
}

export function hasPromptInjection(input: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(input));
}
