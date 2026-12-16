// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockNavigate, mockSignInUser } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockSignInUser: vi.fn(),
}));

vi.mock('../config/authCall', () => ({
  signInUser: mockSignInUser,
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: null }),
}));

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => mockNavigate,
}));

import Login from './Login';

describe('Login - SUB-1', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    mockSignInUser.mockReset();
  });

  // GENERATED_TEST_CASE: SUB-1-TC-01 | Rechazo de autenticación con credenciales incorrectas
  it('SUB-1-TC-01 muestra el error y no navega cuando la autenticación es rechazada', async () => {
    mockSignInUser.mockRejectedValueOnce(new Error('Credenciales incorrectas'));

    const { container } = render(<Login />);
    const emailInput = container.querySelector('#login-email');
    const passwordInput = container.querySelector('#login-password');
    const loginButton = container.querySelector('#login-submit-btn');

    expect(emailInput).not.toBeNull();
    expect(passwordInput).not.toBeNull();
    expect(loginButton).not.toBeNull();

    fireEvent.change(emailInput, { target: { value: 'incorrecto@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'contrasena-incorrecta' } });

    await act(async () => {
      fireEvent.click(loginButton);
    });

    expect(mockSignInUser).toHaveBeenCalledTimes(1);
    expect(mockSignInUser).toHaveBeenCalledWith(
      'incorrecto@example.com',
      'contrasena-incorrecta',
    );

    const errorMessage = await screen.findByText('Error al iniciar sesión');
    expect(errorMessage.classList.contains('error')).toBe(true);
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
