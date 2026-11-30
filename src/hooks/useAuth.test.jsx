// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
const auth = vi.hoisted(() => ({ logoutFirebase: vi.fn(), userListener: vi.fn() }));
vi.mock('../config/authCall', () => auth);
// Mediated storage hook: no browser persistence is used by AuthProvider tests.
vi.mock('./useLocalStorage', async () => { const ReactModule = await import('react'); return { default: (_key, defaultValue) => ReactModule.useState(defaultValue) }; });
import { AuthProvider, useAuth } from './useAuth';
function Consumer() { const value = useAuth(); return <><output>{value.loading ? 'loading' : value.user?.email || 'none'}</output><button onClick={value.logout}>logout</button></>; }
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe('AuthProvider', () => {
  it('loads then exposes the listener user once', async () => { render(<AuthProvider><Consumer /></AuthProvider>); expect(screen.getByRole('status').textContent).toBe('loading'); await act(async () => {}); expect(auth.userListener).toHaveBeenCalledTimes(1); await act(() => auth.userListener.mock.calls[0][0]({ email: 'u@test.dev' })); expect(screen.getByRole('status').textContent).toBe('u@test.dev'); });
  it('clears the user state on logout', async () => { render(<AuthProvider><Consumer /></AuthProvider>); await act(() => auth.userListener.mock.calls.at(-1)[0]({ email: 'u@test.dev' })); await act(() => screen.getByRole('button').click()); expect(auth.logoutFirebase).toHaveBeenCalled(); expect(screen.getByRole('status').textContent).toBe('none'); });
});
