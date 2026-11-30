// @vitest-environment jsdom
import React from 'react'; import { afterEach, describe, expect, it, vi } from 'vitest'; import { render, screen } from '@testing-library/react'; import { MemoryRouter, Route, Routes } from 'react-router-dom';
const hook = vi.hoisted(() => ({ useAuth: vi.fn() })); vi.mock('../hooks/useAuth', () => hook); import { RedirectRoute } from './RedirectRoute';
afterEach(() => vi.restoreAllMocks());
function App() { return <MemoryRouter><Routes><Route path="*" element={<RedirectRoute />} /><Route path="/home" element={<p>home</p>} /><Route path="/login" element={<p>login</p>} /></Routes></MemoryRouter>; }
describe('RedirectRoute', () => { it('shows loader without navigating', () => { hook.useAuth.mockReturnValue({ loading: true, user: null }); render(<App />); expect(screen.getByText('Cargando sesión...')).toBeTruthy(); }); it.each([[{ email: 'x' }, 'home'], [null, 'login']])('routes after loading', (user, target) => { hook.useAuth.mockReturnValue({ loading: false, user }); render(<App />); expect(screen.getByText(target)).toBeTruthy(); }); });
