// @vitest-environment jsdom
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useLocalStorage from './useLocalStorage';

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
afterEach(() => vi.restoreAllMocks());

describe('useLocalStorage', () => {
  it('initializes from existing JSON', () => {
    localStorage.setItem('user', JSON.stringify({ id: 1 }));
    const { result } = renderHook(() => useLocalStorage('user', null));
    expect(result.current[0]).toEqual({ id: 1 });
  });

  it('stores and returns default when missing', () => {
    const { result } = renderHook(() => useLocalStorage('theme', 'light'));
    expect(result.current[0]).toBe('light');
    expect(localStorage.getItem('theme')).toBe('"light"');
  });

  it('persists and reactively updates values', () => {
    const { result } = renderHook(() => useLocalStorage('count', 0));
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2); expect(localStorage.getItem('count')).toBe('2');
  });

  it('uses default for invalid JSON or failed reads', () => {
    localStorage.setItem('bad', '{bad');
    expect(renderHook(() => useLocalStorage('bad', 'fallback')).result.current[0]).toBe('fallback');
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(renderHook(() => useLocalStorage('blocked', 'fallback')).result.current[0]).toBe('fallback');
    getItem.mockRestore();
  });

  it('updates state even when storage writes fail and logs error', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { result } = renderHook(() => useLocalStorage('key', 'initial'));
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    act(() => result.current[1]('next'));
    expect(result.current[0]).toBe('next'); expect(log).toHaveBeenCalled();
  });
});
