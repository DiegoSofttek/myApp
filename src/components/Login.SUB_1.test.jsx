// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Login from './Login';

const { mockNavigate, mockSignInUser, mockUseAuth } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockSignInUser: vi.fn(),
  mockUseAuth: vi.fn(),
}));

vi.mock('../config/authCall', () => ({
  signInUser: mockSignInUser,
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: mockUseAuth,
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

describe('Login - SUB-1', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ user: null });
    mockSignInUser.mockRejectedValue(new Error('Credenciales incorrectas'));
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('SUB-1-TC-01: muestra el error de autenticación ante credenciales incorrectas', async () => {
    render(<Login />);

    fireEvent.change(document.querySelector('#login-email'), {
      target: { value: 'usuario@example.com' },
    });
    fireEvent.change(document.querySelector('#login-password'), {
      target: { value: 'contrasena-invalida' },
    });

    await act(async () => {
      fireEvent.click(document.querySelector('#login-submit-btn'));
      await Promise.resolve();
    });

    expect(mockSignInUser).toHaveBeenCalledTimes(1);
    expect(mockSignInUser).toHaveBeenCalledWith(
      'usuario@example.com',
      'contrasena-invalida',
    );
    expect(document.querySelector('.error')?.textContent).toBe('Error al iniciar sesión');
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
