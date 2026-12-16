// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Login from './Login';
import { signInUser } from '../config/authCall';

const { navigateSpy } = vi.hoisted(() => ({
  navigateSpy: vi.fn(),
}));

vi.mock('../config/authCall', () => ({
  signInUser: vi.fn(),
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: null }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigateSpy,
}));

describe('Login authentication failures (SUB-1)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('SUB-1-TC-01: displays an authentication error and does not navigate for invalid credentials', async () => {
    signInUser.mockRejectedValueOnce(new Error('Invalid credentials'));

    render(<Login />);

    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'invalid@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'incorrect-password' },
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Log In' }));
    });

    expect(signInUser).toHaveBeenCalledWith('invalid@example.com', 'incorrect-password');
    expect(await screen.findByText('Error al iniciar sesión')).not.toBeNull();
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
