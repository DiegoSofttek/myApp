// @vitest-environment jsdom
import React from 'react';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';

const authApi = vi.hoisted(() => ({ logoutFirebase: vi.fn(), userListener: vi.fn() }));
vi.mock('../config/authCall', () => authApi);

import { AuthProvider, useAuth } from './useAuth';

function Consumer() { const auth = useAuth(); return <><span>{auth.loading ? 'loading' : 'ready'}</span><span>{auth.user?.email ?? 'none'}</span><button onClick={auth.logout}>logout</button></>; }
beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('AuthProvider', () => {
  it('exposes persisted user while auth listener is loading, then persists listener user', async () => {
    localStorage.setItem('user', JSON.stringify({ email: 'saved@test.es' }));
    let listener;
    authApi.userListener.mockImplementation((callback) => { listener = callback; });
    render(<AuthProvider><Consumer /></AuthProvider>);
    expect(screen.getByText('loading')).toBeTruthy(); expect(screen.getByText('saved@test.es')).toBeTruthy();
    await act(async () => { listener({ email: 'firebase@test.es' }); });
    expect(screen.getByText('ready')).toBeTruthy(); expect(screen.getByText('firebase@test.es')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('user'))).toEqual({ email: 'firebase@test.es' });
  });

  it('logs out through Firebase and persists a null user', () => {
    authApi.userListener.mockImplementation(() => {});
    render(<AuthProvider><Consumer /></AuthProvider>);
    act(() => screen.getByRole('button', { name: 'logout' }).click());
    expect(authApi.logoutFirebase).toHaveBeenCalled(); expect(screen.getByText('none')).toBeTruthy();
    expect(localStorage.getItem('user')).toBe('null');
  });
});
