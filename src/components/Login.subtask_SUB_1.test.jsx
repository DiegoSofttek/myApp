// @vitest-environment jsdom
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Login from './Login'

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  signInUser: vi.fn(),
}))

vi.mock('../config/authCall', () => ({
  signInUser: mocks.signInUser,
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: null }),
}))

vi.mock('react-router-dom', () => ({
  useNavigate: () => mocks.navigate,
}))

vi.mock('antd', () => {
  const Input = ({ size, className, ...props }) => <input className={className} {...props} />
  Input.Password = ({ size, className, ...props }) => <input className={className} {...props} />

  return {
    Button: ({ color, variant, ...props }) => <button {...props} />,
    Col: ({ xs, md, ...props }) => <div {...props} />,
    Input,
    Row: ({ gutter, ...props }) => <div {...props} />,
  }
})

describe('Login - SUB-1', () => {
  beforeEach(() => {
    mocks.navigate.mockReset()
    mocks.signInUser.mockReset()
  })

  // GENERATED_TEST_CASE: SUB-1-001 | Afficher une erreur après le rejet de l’authentification avec des identifiants incorrects
  it('SUB-1-001 affiche une erreur sans naviguer lorsque les identifiants sont rejetés', async () => {
    mocks.signInUser.mockRejectedValueOnce(new Error('Identifiants incorrects'))

    render(<Login />)

    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'incorrect@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: 'mot-de-passe-invalide' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Log In' }))
    })

    expect(mocks.signInUser).toHaveBeenCalledWith(
      'incorrect@example.com',
      'mot-de-passe-invalide',
    )
    expect(screen.getByText('Error al iniciar sesión')).toBeTruthy()
    expect(mocks.navigate).not.toHaveBeenCalled()
  })
})
