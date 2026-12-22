export const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SCHEDULED: 'border-sky-200 bg-sky-50 text-sky-700',
  DRAFT: 'border-slate-200 bg-slate-100 text-slate-700',
  PAUSED: 'border-amber-200 bg-amber-50 text-amber-700',
  EXPIRED: 'border-rose-200 bg-rose-50 text-rose-700',
  ARCHIVED: 'border-zinc-200 bg-zinc-100 text-zinc-600',
};

const ALL_PLATFORMS = ['WEBSITE', 'FLUTTER_APP'];

/** The platforms a campaign runs on, as the single choice that the form offers. */
export const toPlatformChoice = (platforms?: string[] | null): string =>
  platforms?.length === 1 ? platforms[0] : 'BOTH';

/** The platforms the API expects for a choice. It has no BOTH value. */
export const toPlatforms = (choice: string): string[] =>
  choice === 'BOTH' ? ALL_PLATFORMS : [choice];
