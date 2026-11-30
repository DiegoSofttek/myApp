import { describe, expect, it, vi } from 'vitest';
import { convertTimestampToDate, formatDate } from './utils';

describe('date utilities', () => {
  it('converts Firebase seconds and fractional nanoseconds exactly to milliseconds', () => {
    const result = convertTimestampToDate({ seconds: 1_700_000_000, nanoseconds: 123_456_789 });
    expect(result).toEqual(new Date(1_700_000_000_123));
  });

  it('uses Spanish locale and the documented readable options', () => {
    const date = new Date('2024-01-02T03:04:00Z');
    const locale = vi.spyOn(date, 'toLocaleDateString').mockReturnValue('resultado español');
    expect(formatDate(date)).toBe('resultado español');
    expect(locale).toHaveBeenCalledWith('es-ES', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  });

  it('composes conversion and formatting into a readable Spanish representation', () => {
    const date = convertTimestampToDate({ seconds: 0, nanoseconds: 0 });
    const locale = vi.spyOn(date, 'toLocaleDateString').mockReturnValue('1 de enero de 1970, 00:00');
    expect(formatDate(date)).toBe('1 de enero de 1970, 00:00');
    expect(locale).toHaveBeenCalled();
  });
});
