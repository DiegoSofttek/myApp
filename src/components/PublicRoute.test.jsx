// @vitest-environment jsdom
import React from 'react'; import { afterEach, describe, expect, it, vi } from 'vitest'; import { render, screen } from '@testing-library/react'; import { MemoryRouter, Route, Routes } from 'react-router-dom';
const hook = vi.hoisted(() => ({ useAuth: vi.fn() })); vi.mock('../hooks/useAuth', () => hook); import { PublicRoute } from './PublicRoute';
afterEach(() => vi.restoreAllMocks());
function App() { return <MemoryRouter><Routes><Route path="*" element={<PublicRoute><p>public</p></PublicRoute>} /><Route path="/home" element={<p>home</p>} /></Routes></MemoryRouter>; }
describe('PublicRoute', () => { it('redirects authenticated users to home', () => { hook.useAuth.mockReturnValue({ user: {} }); render(<App />); expect(screen.getByText('home')).toBeTruthy(); }); it('renders child for anonymous users', () => { hook.useAuth.mockReturnValue({ user: null }); render(<App />); expect(screen.getByText('public')).toBeTruthy(); }); });
