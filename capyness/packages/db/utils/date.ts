import { toZonedTime, formatInTimeZone } from 'date-fns-tz';

export const MALAYSIA_TZ = 'Asia/Kuala_Lumpur';

/**
 * Get current UTC time (safe for DB storage).
 */
export function nowUtc(): Date {
  return new Date();
}

/**
 * Get current Malaysia time as UTC Date for DB storage.
 * The returned Date represents the current moment in time, which when displayed
 * in Malaysia timezone will show the correct Malaysia wall-clock time.
 */
export function nowMalaysiaUtc(): Date {
  // Get current time (this already represents the correct moment in time)
  // The database will store this as UTC, and when converted back to Malaysia timezone
  // for display, it will show the correct Malaysia time
  return new Date();
}

/**
 * Convert Malaysia time to UTC manually.
 */
export function malaysiaToUtc(date: Date): Date {
  // Format the date in Malaysia timezone as ISO string
  const malaysiaString = formatInTimeZone(date, MALAYSIA_TZ, "yyyy-MM-dd'T'HH:mm:ssXXX");
  // Parse back into UTC Date
  return new Date(malaysiaString);
}

/**
 * Convert UTC -> Malaysia time.
 */
export function utcToMalaysia(date: Date): Date {
  return toZonedTime(date, MALAYSIA_TZ);
}

/**
 * Format UTC -> Malaysia time with pattern.
 */
export function formatMalaysia(date: Date, pattern = 'yyyy-MM-dd HH:mm:ss'): string {
  return formatInTimeZone(date, MALAYSIA_TZ, pattern);
}
