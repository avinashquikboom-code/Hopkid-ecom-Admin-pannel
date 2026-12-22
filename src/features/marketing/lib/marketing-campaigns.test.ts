import { describe, expect, it } from 'vitest';
import { toPlatformChoice, toPlatforms } from './marketing-campaigns';

describe('campaign platforms', () => {
  it('sends every platform for BOTH', () => {
    expect(toPlatforms('BOTH')).toEqual(['WEBSITE', 'FLUTTER_APP']);
    expect(toPlatforms('WEBSITE')).toEqual(['WEBSITE']);
  });

  it('reads the saved platforms back as one choice', () => {
    expect(toPlatformChoice(['WEBSITE', 'FLUTTER_APP'])).toBe('BOTH');
    expect(toPlatformChoice(['FLUTTER_APP'])).toBe('FLUTTER_APP');
    expect(toPlatformChoice([])).toBe('BOTH');
  });
});
