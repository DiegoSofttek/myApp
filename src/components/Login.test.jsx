// @vitest-environment jsdom
import React from 'react';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
const authApi = vi.hoisted(() => ({ signInUser: vi.fn() })); const useAuth = vi.hoisted(() => vi.fn());
vi.mock('../config/authCall', () => authApi); vi.mock('../hooks/useAuth', () => ({ useAuth }));
vi.mock('antd', () => { const Input = (props) => <input {...props} />; Input.Password = Input; return { Button: ({ children, ...p }) => <button {...p}>{children}</button>, Input, Row: ({ children }) => <div>{children}</div>, Col: ({ children }) => <div>{children}</div> }; });
import Login from './Login';
const view = () => render(<MemoryRouter initialEntries={['/login']}><Routes><Route path="/login" element={<Login />} /><Route path="/home" element={<div>home</div>} /></Routes></MemoryRouter>);
beforeEach(() => { vi.clearAllMocks(); useAuth.mockReturnValue({ user: null }); }); afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe('Login', () => {
 it('enables submit only after email and password and submits credentials', async () => { view(); const button = screen.getByRole('button', { name: 'Log In' }); expect(button.disabled).toBe(true); fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'a@test.es' } }); fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'pw' } }); expect(button.disabled).toBe(false); fireEvent.click(button); await waitFor(() => expect(authApi.signInUser).toHaveBeenCalledWith('a@test.es', 'pw')); });
 it('shows failure message', async () => { authApi.signInUser.mockRejectedValue(new Error('bad')); view(); fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'a' } }); fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'p' } }); fireEvent.click(screen.getByRole('button', { name: 'Log In' })); expect(await screen.findByText('Error al iniciar sesión')).toBeTruthy(); });
 it('navigates home when auth supplies a user', () => { useAuth.mockReturnValue({ user: { uid: '1' } }); view(); expect(screen.getByText('home')).toBeTruthy(); });
});
