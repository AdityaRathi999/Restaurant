import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRestaurant } from '../context/useRestaurant'
import { ApiError, fetchData } from '../lib/api'

export function LoginPage() {
  const { signIn } = useRestaurant()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [registering, setRegistering] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    try {
      if (registering) {
        await fetchData('/auth/register', null, {
          method: 'POST',
          body: JSON.stringify({ name, email, password }),
        })
      }

      const form = new URLSearchParams({ username: email, password })
      const result = await fetchData<{ access_token: string }>('/auth/token', null, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      })

      let actualRole: 'customer' | 'staff' = 'customer'
      if (!registering) {
        try {
          await fetchData<unknown[]>('/staff/orders', result.access_token)
          actualRole = 'staff'
        } catch (cause) {
          if (!(cause instanceof ApiError) || cause.status !== 403) throw cause
        }
      }

      signIn({ token: result.access_token, email, role: actualRole })
      navigate(actualRole === 'staff' ? '/staff/orders' : '/menu')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign in.')
    }
  }

  return (
    <section className="page login-page">
      <p className="eyebrow">DHORAN RESTAURANT</p>
      <h1>{registering ? 'Create account' : 'Sign in'}</h1>
      <form className="login-form" onSubmit={submit}>
        {registering && <label>Name<input required value={name} onChange={(event) => setName(event.target.value)} /></label>}
        <label>Email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p className="error">{error}</p>}
        <button className="submit-button">{registering ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="text-button" onClick={() => { setError(''); setRegistering(!registering) }}>
        {registering ? 'Already registered? Sign in' : 'New customer? Create an account'}
      </button>
      <p className="back-to-menu"><Link to="/menu">Back to menu</Link></p>
    </section>
  )
}
