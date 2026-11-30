// @vitest-environment jsdom
import React from 'react';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
const useAuth = vi.hoisted(() => vi.fn());
vi.mock('../hooks/useAuth', () => ({ useAuth }));
import { RedirectRoute } from './RedirectRoute';
const renderRoute = () => render(<MemoryRouter initialEntries={['/']}><Routes><Route path="/" element={<RedirectRoute />} /><Route path="/home" element={<div>home</div>} /><Route path="/login" element={<div>login</div>} /></Routes></MemoryRouter>);
beforeEach(() => vi.clearAllMocks()); afterEach(() => vi.restoreAllMocks());
describe('RedirectRoute', () => {
 it('shows loader while loading', () => { useAuth.mockReturnValue({ user: null, loading: true }); renderRoute(); expect(screen.getByText('Cargando sesión...')).toBeTruthy(); });
 it('redirects authenticated users home', () => { useAuth.mockReturnValue({ user: {}, loading: false }); renderRoute(); expect(screen.getByText('home')).toBeTruthy(); });
 it('redirects unauthenticated users to login', () => { useAuth.mockReturnValue({ user: null, loading: false }); renderRoute(); expect(screen.getByText('login')).toBeTruthy(); });
});
