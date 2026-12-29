import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatRelative } from '@/utils/relativeDate';

describe('formatRelative', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['2026-12-28T08:00:00Z', 'fr', 'aujourd’hui'],
    ['2026-12-27T08:00:00Z', 'en', 'yesterday'],
    ['2026-12-08T08:00:00Z', 'fr', 'il y a 20 jours'],
    ['2026-09-20T08:00:00Z', 'en', '3 months ago'],
    ['2024-06-01T08:00:00Z', 'fr', 'il y a 2 ans'],
  ])('%s in %s', (date, lang, expected) => {
    expect(formatRelative(date, lang)).toBe(expected);
  });
});
