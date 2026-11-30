// @vitest-environment jsdom
import React from 'react'; import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'; import { render, screen } from '@testing-library/react'; import { MemoryRouter, Routes, Route } from 'react-router-dom';
const useAuth = vi.hoisted(() => vi.fn()); vi.mock('../hooks/useAuth', () => ({ useAuth })); import { ProtectedRoute } from './ProtectedRoute';
const view = () => render(<MemoryRouter initialEntries={['/private']}><Routes><Route path="/private" element={<ProtectedRoute><div>secret</div></ProtectedRoute>} /><Route path="/login" element={<div>login</div>} /></Routes></MemoryRouter>);
beforeEach(() => vi.clearAllMocks()); afterEach(() => vi.restoreAllMocks());
describe('ProtectedRoute', () => { it('redirects anonymous user', () => { useAuth.mockReturnValue({ user: null }); view(); expect(screen.getByText('login')).toBeTruthy(); }); it('renders children for user', () => { useAuth.mockReturnValue({ user: {} }); view(); expect(screen.getByText('secret')).toBeTruthy(); }); });
