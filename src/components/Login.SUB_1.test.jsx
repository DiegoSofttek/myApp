// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Login from './Login';

const mocks = vi.hoisted(() => ({
  signInUser: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock('../config/authCall', () => ({
  signInUser: mocks.signInUser,
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: mocks.useAuth,
}));

vi.mock('antd', () => {
  const Input = ({ children: _children, ...props }) => <input {...props} />;
  Input.Password = ({ children: _children, ...props }) => <input {...props} />;

  return {
    Button: ({ children, ...props }) => <button {...props}>{children}</button>,
    Col: ({ children, ...props }) => <div {...props}>{children}</div>,
    Input,
    Row: ({ children, ...props }) => <div {...props}>{children}</div>,
  };
});

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="current-location">{location.pathname}</output>;
}

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Login />
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe('Login — SUB-1', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.useAuth.mockReturnValue({ user: null });
    mocks.signInUser.mockReset();
  });

  it('SUB-1-TC-01: affiche le message d’erreur après le rejet de credentials incorrects', async () => {
    // GENERATED_TEST_CASE: SUB-1-TC-01 | Rejet d’authentification avec des identifiants incorrects
    mocks.signInUser.mockRejectedValue(new Error('invalid credentials'));
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'incorrect@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'mauvais-mot-de-passe' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log In' }));

    await waitFor(() => {
      expect(mocks.signInUser).toHaveBeenCalledWith(
        'incorrect@example.com',
        'mauvais-mot-de-passe',
      );
    });

    const error = await screen.findByText('Error al iniciar sesión');
    expect(error.classList.contains('error')).toBe(true);
  });

  it('SUB-1-TC-02: reste sur la connexion sans redirection après un rejet', async () => {
    // GENERATED_TEST_CASE: SUB-1-TC-02 | Échec d’authentification sans navigation réussie
    mocks.signInUser.mockRejectedValue(new Error('invalid credentials'));
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'incorrect@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'mauvais-mot-de-passe' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log In' }));

    await screen.findByText('Error al iniciar sesión');

    expect(screen.getByRole('heading', { name: 'Inicía Sesión' })).not.toBeNull();
    expect(screen.getByTestId('current-location').textContent).toBe('/login');
  });
});
