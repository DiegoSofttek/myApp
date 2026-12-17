// @vitest-environment jsdom
import { act } from 'react'
import { fireEvent, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Login from './Login'
import { signInUser } from '../config/authCall'

const { mockNavigate } = vi.hoisted(() => ({ mockNavigate: vi.fn() }))

vi.mock('../config/authCall', () => ({
  signInUser: vi.fn(),
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: null }),
}))

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

describe('Login - SUB-1', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('SUB-1-LOGIN-INVALID-CREDENTIALS: exibe erro e não navega quando a autenticação falha', async () => {
    signInUser.mockRejectedValue(new Error('Credenciais inválidas'))

    const { container } = render(<Login />)
    const email = 'invalid@example.com'
    const password = 'senha-incorreta'

    fireEvent.change(container.querySelector('#login-email'), {
      target: { value: email },
    })
    fireEvent.change(container.querySelector('#login-password'), {
      target: { value: password },
    })

    await act(async () => {
      fireEvent.click(container.querySelector('#login-submit-btn'))
      await Promise.resolve()
    })

    expect(signInUser).toHaveBeenCalledWith(email, password)
    expect(container.querySelector('p.error')?.textContent).toBe('Error al iniciar sesión')
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})
