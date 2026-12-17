// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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
    mockNavigate.mockReset();
    mockSignInUser.mockReset();
    mockSignInUser.mockRejectedValue(new Error('Credenciais inválidas'));
    mockUseAuth.mockReturnValue({ user: null });
  });

  it('SUB-1-TC-01 exibe um erro após a autenticação falhar com credenciais incorretas', async () => {
    // GENERATED_TEST_CASE: SUB-1-TC-01 | Exibir erro ao falhar a autenticação com credenciais incorretas
    const { container } = render(<Login />);

    fireEvent.change(container.querySelector('#login-email'), {
      target: { value: 'invalido@example.com' },
    });
    fireEvent.change(container.querySelector('#login-password'), {
      target: { value: 'senha-incorreta' },
    });
    fireEvent.click(container.querySelector('#login-submit-btn'));

    await waitFor(() => {
      expect(mockSignInUser).toHaveBeenCalledWith(
        'invalido@example.com',
        'senha-incorreta',
      );
    });

    const error = await screen.findByText('Error al iniciar sesión');
    expect(error.classList.contains('error')).toBe(true);
  });

  it('SUB-1-TC-02 não navega para /home após a autenticação falhar', async () => {
    // GENERATED_TEST_CASE: SUB-1-TC-02 | Não redirecionar após falha de autenticação
    const { container } = render(<Login />);

    fireEvent.change(container.querySelector('#login-email'), {
      target: { value: 'invalido@example.com' },
    });
    fireEvent.change(container.querySelector('#login-password'), {
      target: { value: 'senha-incorreta' },
    });
    fireEvent.click(container.querySelector('#login-submit-btn'));

    await screen.findByText('Error al iniciar sesión');

    expect(mockNavigate).not.toHaveBeenCalledWith('/home');
  });
});
