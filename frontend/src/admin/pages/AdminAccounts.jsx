import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LuEye, LuEyeOff, LuKeyRound } from 'react-icons/lu'
import { api } from '../api/client.js'
import AdminToast from '../components/AdminToast.jsx'
import PageHeader from '../components/PageHeader.jsx'
import styles from './AdminAccounts.module.css'

function formatDate(value) {
  if (!value) return 'Date inconnue'
  const date = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)
  return Number.isNaN(date.getTime())
    ? 'Date inconnue'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' }).format(date)
}

function PasswordField({ label, value, onChange, autoComplete, required = false, minLength, hint }) {
  const [visible, setVisible] = useState(false)
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <span className={styles.passwordControl}>
        <input required={required} type={visible ? 'text' : 'password'} minLength={minLength} maxLength={256} autoComplete={autoComplete} value={value} onChange={onChange} />
        <button type="button" aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} aria-pressed={visible} onClick={() => setVisible((current) => !current)}>
          {visible ? <LuEyeOff aria-hidden="true" /> : <LuEye aria-hidden="true" />}
        </button>
      </span>
      {hint && <small>{hint}</small>}
    </label>
  )
}

export default function AdminAccounts() {
  const queryClient = useQueryClient()
  const profileQuery = useQuery({ queryKey: ['/api/auth/me'], queryFn: () => api('/api/auth/me'), select: (result) => result?.data })
  const [profile, setProfile] = useState({ username: '', currentPassword: '', newPassword: '', confirmPassword: '' })
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    if (profileQuery.data) setProfile((current) => ({ ...current, username: profileQuery.data.username }))
  }, [profileQuery.data])

  const profileMutation = useMutation({
    mutationFn: (body) => api('/api/auth/users/me', { method: 'PUT', body }),
    onSuccess: async () => {
      setProfile((current) => ({ ...current, currentPassword: '', newPassword: '', confirmPassword: '' }))
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] })
      setFeedback({ type: 'success', message: 'Votre compte a été mis à jour.' })
    },
    onError: (error) => setFeedback({ type: 'error', message: error.message }),
  })
  function saveProfile(event) {
    event.preventDefault()
    setFeedback(null)
    if (profile.newPassword && profile.newPassword !== profile.confirmPassword) {
      setFeedback({ type: 'error', message: 'Les nouveaux mots de passe ne correspondent pas.' })
      return
    }
    profileMutation.mutate({
      username: profile.username,
      currentPassword: profile.currentPassword,
      ...(profile.newPassword ? { newPassword: profile.newPassword } : {}),
    })
  }

  return (
    <>
      <PageHeader title="Comptes administrateurs" description="Gérez votre identifiant, votre mot de passe et les accès à l’administration." />
      <AdminToast event={feedback} type={feedback?.type} message={feedback?.message} onDismiss={() => setFeedback(null)} />
      <div className={styles.grid}>
        <section className={styles.panel} aria-labelledby="my-account-title">
          <div className={styles.panelTitle}><LuKeyRound aria-hidden="true" /><div><h2 id="my-account-title">Mon compte</h2><p>Confirmez votre mot de passe actuel pour enregistrer les changements.</p>{profileQuery.data?.updatedAt && <p className={styles.updated}>Dernière modification : <time dateTime={profileQuery.data.updatedAt}>{formatDate(profileQuery.data.updatedAt)}</time></p>}</div></div>
          {profileQuery.isPending ? <p className={styles.state}>Chargement du compte…</p> : (
            <form className={styles.form} onSubmit={saveProfile}>
              <label className={styles.field}><span>Identifiant</span><input required minLength={3} maxLength={64} autoComplete="username" value={profile.username} onChange={(event) => setProfile({ ...profile, username: event.target.value })} /></label>
              <PasswordField label="Mot de passe actuel" required autoComplete="current-password" value={profile.currentPassword} onChange={(event) => setProfile({ ...profile, currentPassword: event.target.value })} />
              <PasswordField label={<>Nouveau mot de passe <small>(facultatif)</small></>} minLength={8} autoComplete="new-password" value={profile.newPassword} onChange={(event) => setProfile({ ...profile, newPassword: event.target.value })} hint="8 caractères minimum." />
              {profile.newPassword && <PasswordField label="Confirmer le nouveau mot de passe" required minLength={8} autoComplete="new-password" value={profile.confirmPassword} onChange={(event) => setProfile({ ...profile, confirmPassword: event.target.value })} />}
              <button className={styles.primary} disabled={profileMutation.isPending}>{profileMutation.isPending ? 'Enregistrement…' : 'Mettre à jour mon compte'}</button>
            </form>
          )}
        </section>

      </div>
    </>
  )
}
