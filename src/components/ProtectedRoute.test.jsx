// @vitest-environment jsdom
import React from 'react'; import { afterEach, describe, expect, it, vi } from 'vitest'; import { render, screen } from '@testing-library/react'; import { MemoryRouter, Route, Routes } from 'react-router-dom';
const hook = vi.hoisted(() => ({ useAuth: vi.fn() })); vi.mock('../hooks/useAuth', () => hook); import { ProtectedRoute } from './ProtectedRoute';
afterEach(() => vi.restoreAllMocks());
function App() { return <MemoryRouter><Routes><Route path="*" element={<ProtectedRoute><p>private</p></ProtectedRoute>} /><Route path="/login" element={<p>login</p>} /></Routes></MemoryRouter>; }
describe('ProtectedRoute', () => { it('redirects anonymous users', () => { hook.useAuth.mockReturnValue({ user: null }); render(<App />); expect(screen.getByText('login')).toBeTruthy(); }); it('renders children for users', () => { hook.useAuth.mockReturnValue({ user: {} }); render(<App />); expect(screen.getByText('private')).toBeTruthy(); }); });
