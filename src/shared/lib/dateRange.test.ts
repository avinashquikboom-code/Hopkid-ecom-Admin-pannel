import { afterEach, describe, expect, it, vi } from 'vitest';
import { toDateTimeInput } from './dateRange';

describe('toDateTimeInput', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(['Asia/Kolkata', 'UTC', 'America/New_York'])('keeps the same instant in %s', (zone) => {
    vi.stubEnv('TZ', zone);
    const saved = '2027-01-15T04:30:00.000Z';
    expect(new Date(toDateTimeInput(saved)).toISOString()).toBe(saved);
  });

  it('is empty without a date', () => {
    expect(toDateTimeInput(null)).toBe('');
  });
});
