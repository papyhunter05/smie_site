import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import { api } from '../api/client.js'
import { useAuth } from '../auth/auth-context.js'
import logo from '../../assets/logo-smie.svg'
import styles from './Login.module.css'

// À ADAPTER à ton API : noms des champs envoyés au serveur
const FIELDS = { identifier: 'username', password: 'password' }

export default function Login() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const from = location.state?.from?.pathname ?? '/admin'
  if (isAuthenticated) return <Navigate to={from} replace />

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const form = new FormData(e.currentTarget)
    try {
      const res = await api('/api/auth/login', {
        method: 'POST',
        body: {
          [FIELDS.identifier]: form.get('identifier'),
          [FIELDS.password]: form.get('password'),
        },
      })
      const token = res?.token ?? res?.jeton ?? res?.accessToken     // à adapter à ta réponse
      if (!token) throw new Error('Réponse inattendue du serveur.')
      login(token)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.status === 400 || err.status === 401 ? 'Identifiants incorrects.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={onSubmit}>
        <img className={styles.logo} src={logo} alt="Logo SMIE" />
        <h1 className={styles.title}>Administration</h1>
        <p className={styles.subtitle}>SMIE · connexion</p>

        <label className={styles.field}>
          <span>Identifiant</span>
          <input name="identifier" type="text" autoComplete="username" required />
        </label>
        <label className={styles.field}>
          <span>Mot de passe</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <Button type="submit" variant="green" disabled={loading}>
          {loading ? 'Connexion…' : 'Se connecter'}
        </Button>
      </form>
    </main>
  )
}
