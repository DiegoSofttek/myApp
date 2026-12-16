import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { convertTimestampToDate, formatDate } from './utils';

const originalEnv = { ...process.env };

describe('utilitaires de dates', () => {
  beforeEach(() => {
    process.env = { ...originalEnv, TEST_API_KEY: 'test-mock-key' };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env = originalEnv;
  });

  it('convertit les secondes et les nanosecondes Firebase en Date JavaScript', () => {
    const result = convertTimestampToDate({
      seconds: 1_700_000_000,
      nanoseconds: 123_000_000,
    });

    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(1_700_000_000_123);
  });

  it('formate une date dans la locale espagnole avec les options lisibles attendues', () => {
    const date = new Date(2024, 0, 5, 14, 30);
    const localeSpy = vi.spyOn(Date.prototype, 'toLocaleDateString');

    const result = formatDate(date);

    expect(localeSpy).toHaveBeenCalledWith('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    expect(result).toContain('enero');
    expect(result).toContain('2024');
  });
});
