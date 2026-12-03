export const DATE_UNAVAILABLE = 'Date unavailable';

/**
 * Safely parses unknown date inputs (ISO strings, YYYY-MM-DD, human-readable dates,
 * Date instances, or Firestore Timestamp objects) into a valid Date or null.
 * Never defaults missing/null inputs to the current date.
 */
export function parseValidDate(input: unknown): Date | null {
  if (input === null || input === undefined) {
    return null;
  }

  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }

  // Handle Firestore Timestamp instances or serialized { seconds, nanoseconds }
  if (typeof input === 'object') {
    const maybeTs = input as { toDate?: () => Date; seconds?: number; _seconds?: number };
    if (typeof maybeTs.toDate === 'function') {
      try {
        const converted = maybeTs.toDate();
        return converted instanceof Date && !Number.isNaN(converted.getTime()) ? converted : null;
      } catch {
        return null;
      }
    }
    const seconds = typeof maybeTs.seconds === 'number' ? maybeTs.seconds : maybeTs._seconds;
    if (typeof seconds === 'number' && Number.isFinite(seconds)) {
      const converted = new Date(seconds * 1000);
      return Number.isNaN(converted.getTime()) ? null : converted;
    }
    return null;
  }

  if (typeof input === 'number') {
    if (!Number.isFinite(input) || input <= 0) return null;
    const d = new Date(input);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;

    // Preserve calendar date for YYYY-MM-DD strings in UTC noon so Europe/London never shifts a day
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (dateOnlyMatch) {
      const year = Number(dateOnlyMatch[1]);
      const month = Number(dateOnlyMatch[2]);
      const day = Number(dateOnlyMatch[3]);
      if (month < 1 || month > 12 || day < 1 || day > 31) return null;
      const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
      if (
        Number.isNaN(d.getTime()) ||
        d.getUTCFullYear() !== year ||
        d.getUTCMonth() !== month - 1 ||
        d.getUTCDate() !== day
      ) {
        return null;
      }
      return d;
    }

    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

/**
 * Validates and normalizes an incoming API/DB date value to an ISO-compatible string or null.
 * Preserves YYYY-MM-DD strings cleanly and converts Firestore Timestamps to ISO strings.
 */
export function normalizeDateOrNull(input: unknown): string | null {
  if (input === null || input === undefined) return null;

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const parsed = parseValidDate(trimmed);
    if (!parsed) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    return parsed.toISOString();
  }

  const parsed = parseValidDate(input);
  return parsed ? parsed.toISOString() : null;
}

/**
 * Formats a date in UK English (en-GB, Europe/London timezone).
 * Returns fallback ("Date unavailable") when the date is null, missing, or invalid.
 */
export function formatDisplayDate(
  input: unknown,
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Europe/London',
  },
  fallback: string = DATE_UNAVAILABLE
): string {
  const parsed = parseValidDate(input);
  if (!parsed) {
    // Allow non-date relative labels (e.g. "2 hours ago", "Yesterday", "TBD") if explicitly passed as readable strings
    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (
        trimmed &&
        (trimmed.includes('ago') ||
          trimmed === 'Yesterday' ||
          trimmed === 'Today' ||
          trimmed.startsWith('Scheduled'))
      ) {
        return trimmed;
      }
    }
    return fallback;
  }

  try {
    return parsed.toLocaleDateString('en-GB', {
      timeZone: 'Europe/London',
      ...options,
    });
  } catch {
    return fallback;
  }
}

/**
 * Formats a date as YYYY-MM-DD (UTC/UK safe) or returns fallback.
 */
export function formatShortIsoDate(input: unknown, fallback: string = DATE_UNAVAILABLE): string {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    const valid = parseValidDate(input.trim());
    return valid ? input.trim() : fallback;
  }
  const parsed = parseValidDate(input);
  if (!parsed) return fallback;
  return parsed.toISOString().slice(0, 10);
}

/**
 * Extracts day and month badge parts safely for AuditTrailCard without crashing on null/empty strings.
 */
export function formatAuditDateParts(input: unknown): { day: string; month: string } {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return { day: '--', month: 'N/A' };

    // Handle short format like "10 Aug"
    const spaceParts = trimmed.split(/\s+/);
    if (spaceParts.length >= 2 && /^\d{1,2}$/.test(spaceParts[0])) {
      return { day: spaceParts[0], month: spaceParts[1] };
    }
  }

  const parsed = parseValidDate(input);
  if (!parsed) {
    return { day: '--', month: 'N/A' };
  }

  try {
    const day = parsed.toLocaleDateString('en-GB', { day: '2-digit', timeZone: 'Europe/London' });
    const month = parsed.toLocaleDateString('en-GB', { month: 'short', timeZone: 'Europe/London' });
    return { day, month };
  } catch {
    return { day: '--', month: 'N/A' };
  }
}

/**
 * Safe descending comparator for dates; puts missing/invalid dates after valid ones.
 */
export function compareDatesDesc(a: unknown, b: unknown): number {
  const dateA = parseValidDate(a);
  const dateB = parseValidDate(b);
  const timeA = dateA ? dateA.getTime() : -Infinity;
  const timeB = dateB ? dateB.getTime() : -Infinity;
  if (timeA === timeB) return 0;
  return timeB - timeA;
}
