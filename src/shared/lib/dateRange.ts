const DAY_MS = 86_400_000;

/** Presets for the order and audit log filters. Ranges cover whole local days. */
export type TimestampPreset = 'all' | 'today' | 'yesterday' | '7d' | '30d' | 'custom';

export function resolveTimestampRange(
  preset: TimestampPreset,
  customStart: string,
  customEnd: string,
): { startDate?: string; endDate?: string } {
  if (preset === 'all') return {};
  if (preset === 'custom') {
    return {
      startDate: customStart ? new Date(`${customStart}T00:00:00`).toISOString() : undefined,
      endDate: customEnd ? new Date(`${customEnd}T23:59:59`).toISOString() : undefined,
    };
  }

  const now = new Date();
  const dayOffset = (days: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
  const endOfDay = (day: Date) =>
    new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59, 999);

  const firstDay = { today: 0, yesterday: 1, '7d': 6, '30d': 29 }[preset];
  const lastDay = preset === 'yesterday' ? 1 : 0;
  return {
    startDate: dayOffset(firstDay).toISOString(),
    endDate: endOfDay(dayOffset(lastDay)).toISOString(),
  };
}

/** Presets for the report pages, which send plain YYYY-MM-DD dates. */
export const REPORT_DATE_PRESETS = [
  { key: 'TODAY', label: 'Today' },
  { key: 'YESTERDAY', label: 'Yesterday' },
  { key: 'LAST_7_DAYS', label: 'Last 7 Days' },
  { key: 'LAST_30_DAYS', label: 'Last 30 Days' },
  { key: 'THIS_MONTH', label: 'This Month' },
  { key: 'LAST_MONTH', label: 'Last Month' },
  { key: 'THIS_YEAR', label: 'This Year' },
  { key: 'CUSTOM', label: 'Custom' },
] as const;

export function resolveReportRange(preset: string): { startDate: string; endDate: string } {
  const now = new Date();
  const format = (date: Date) =>
    [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
  const daysAgo = (days: number) => format(new Date(now.getTime() - days * DAY_MS));
  const today = format(now);

  switch (preset) {
    case 'TODAY':
      return { startDate: today, endDate: today };
    case 'YESTERDAY':
      return { startDate: daysAgo(1), endDate: daysAgo(1) };
    case 'LAST_7_DAYS':
      return { startDate: daysAgo(7), endDate: today };
    case 'THIS_MONTH':
      return { startDate: format(new Date(now.getFullYear(), now.getMonth(), 1)), endDate: today };
    case 'LAST_MONTH':
      return {
        startDate: format(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        endDate: format(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
    case 'THIS_YEAR':
      return { startDate: format(new Date(now.getFullYear(), 0, 1)), endDate: today };
    default:
      return { startDate: daysAgo(30), endDate: today };
  }
}

/** An instant as a `datetime-local` input shows it, in the local time that the form reads back. */
export function toDateTimeInput(value?: string | Date | null): string {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
