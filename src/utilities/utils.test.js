import { describe, it, expect, vi, afterEach } from 'vitest';
import { convertTimestampToDate, formatDate } from './utils';

afterEach(() => vi.restoreAllMocks());

describe('date utilities', () => {
  it('converts Firebase seconds and nanoseconds preserving milliseconds', () => {
    const result = convertTimestampToDate({ seconds: 1_700_000_000, nanoseconds: 456_000_000 });
    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(1_700_000_000_456);
  });

  it('formats dates using Spanish locale and UI options', () => {
    const date = new Date('2024-01-02T03:04:00Z');
    const spy = vi.spyOn(date, 'toLocaleDateString').mockReturnValue('fecha legible');
    expect(formatDate(date)).toBe('fecha legible');
    expect(spy).toHaveBeenCalledWith('es-ES', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  });

  it('composes timestamp conversion and readable date formatting', () => {
    const formatted = formatDate(convertTimestampToDate({ seconds: 0, nanoseconds: 0 }));
    expect(typeof formatted).toBe('string');
    expect(formatted.length).toBeGreaterThan(0);
  });
});
