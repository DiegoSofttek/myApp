// @vitest-environment jsdom
import React from 'react'; import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'; import { render, screen } from '@testing-library/react'; import { MemoryRouter, Routes, Route } from 'react-router-dom';
const useAuth = vi.hoisted(() => vi.fn()); vi.mock('../hooks/useAuth', () => ({ useAuth })); import { PublicRoute } from './PublicRoute';
const view = () => render(<MemoryRouter initialEntries={['/login']}><Routes><Route path="/login" element={<PublicRoute><div>public page</div></PublicRoute>} /><Route path="/home" element={<div>home</div>} /></Routes></MemoryRouter>);
beforeEach(() => vi.clearAllMocks()); afterEach(() => vi.restoreAllMocks());
describe('PublicRoute', () => { it('redirects signed-in user home', () => { useAuth.mockReturnValue({ user: {} }); view(); expect(screen.getByText('home')).toBeTruthy(); }); it('renders children when anonymous', () => { useAuth.mockReturnValue({ user: null }); view(); expect(screen.getByText('public page')).toBeTruthy(); }); });
