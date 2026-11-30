// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import useLocalStorage from './useLocalStorage';
function Harness({ initial = 'default' }) { const [value, setValue] = useLocalStorage('value', initial); return <><output>{String(value)}</output><button onClick={() => setValue('changed')}>change</button></>; }
afterEach(() => { cleanup(); window.localStorage.clear(); vi.restoreAllMocks(); });
describe('useLocalStorage', () => {
  it('initializes from existing JSON', () => { localStorage.setItem('value', JSON.stringify('saved')); render(<Harness />); expect(screen.getByRole('status').textContent).toBe('saved'); });
  it('stores and returns default when missing', () => { render(<Harness initial="fallback" />); expect(screen.getByRole('status').textContent).toBe('fallback'); expect(localStorage.getItem('value')).toBe('"fallback"'); });
  it('serializes a new value and updates state', async () => { render(<Harness />); await act(() => screen.getByRole('button').click()); expect(screen.getByRole('status').textContent).toBe('changed'); expect(localStorage.getItem('value')).toBe('"changed"'); });
  it('uses default for invalid JSON and getItem errors', () => { localStorage.setItem('value', '{bad'); const first = render(<Harness initial="fallback" />); expect(screen.getByRole('status').textContent).toBe('fallback'); first.unmount(); vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); }); render(<Harness initial="safe" />); expect(screen.getByRole('status').textContent).toBe('safe'); });
  it('updates state if setItem fails', async () => { const log = vi.spyOn(console, 'log').mockImplementation(() => {}); vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); }); render(<Harness />); await act(() => screen.getByRole('button').click()); expect(screen.getByRole('status').textContent).toBe('changed'); expect(log).toHaveBeenCalled(); });
});
