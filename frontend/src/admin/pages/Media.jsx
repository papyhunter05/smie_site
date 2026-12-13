import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LuImage, LuPlus, LuSearch, LuTrash2, LuUpload, LuX } from 'react-icons/lu'
import { api, asList } from '../api/client.js'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../components/PageHeader.jsx'
import AdminToast from '../components/AdminToast.jsx'
import styles from './Media.module.css'

const MEDIA_KEY = ['/api/media']
const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
const MEDIA_KEY_PATTERN = /^[a-z0-9][a-z0-9._-]{0,119}$/i
const EMPTY_MEDIA = []
const mediaUrl = (key) => `${API_BASE_URL.replace(/\/$/, '')}/api/media/${encodeURIComponent(key)}`

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

function MediaDialog({ media, initialKey = '', saving, error, onClose, onSave }) {
  const [key, setKey] = useState(initialKey)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [fileError, setFileError] = useState('')
  const existing = media.find((item) => item.key === key.trim())
  const imageSrc = preview || (existing ? mediaUrl(existing.key) : '')
  const keyIsValid = MEDIA_KEY_PATTERN.test(key.trim())

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  function selectFile(event) {
    const selected = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!selected) return
    if (!selected.type.startsWith('image/')) {
      setFile(null)
      setPreview('')
      setFileError('Choisissez un fichier image valide.')
      return
    }
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
    setFileError('')
  }

  function submit(event) {
    event.preventDefault()
    if (!keyIsValid) return
    if (!file) {
      setFileError('Choisissez une image à envoyer.')
      return
    }
    onSave(key.trim(), file)
  }

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose()
      }}
    >
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="media-dialog-title">
        <header className={styles.dialogHeader}>
          <div>
            <h2 id="media-dialog-title">{existing ? 'Remplacer un média' : 'Ajouter un média'}</h2>
            <p>Les images existantes sous cette clé seront remplacées.</p>
          </div>
          <button className={styles.iconButton} type="button" aria-label="Fermer" disabled={saving} onClick={onClose}>
            <LuX aria-hidden="true" />
          </button>
        </header>

        <form className={styles.form} onSubmit={submit}>
          <label className={styles.field}>
            <span>Clé du média *</span>
            <input
              autoFocus
              required
              maxLength={120}
              pattern="[a-zA-Z0-9][a-zA-Z0-9._-]*"
              title="Utilisez des lettres, des chiffres, des points, des tirets ou des tirets bas."
              value={key}
              onChange={(event) => setKey(event.target.value)}
            />
            <small>Cette clé ne doit contenir ni espace ni barre oblique.</small>
          </label>

          {existing && <p className={styles.warning}>Un média existe déjà sous cette clé et sera remplacé.</p>}

          <section className={styles.uploadField} aria-label="Fichier image">
            <div className={styles.uploadHeading}>
              <span>Fichier image *</span>
              {file && <span className={styles.fileSize}>{formatSize(file.size)}</span>}
            </div>
            <label className={styles.filePicker}>
              <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={selectFile} />
              <LuUpload aria-hidden="true" />
              <span>{file ? 'Choisir une autre image' : 'Parcourir les fichiers'}</span>
            </label>
            {imageSrc && <img className={styles.preview} src={imageSrc} alt="Aperçu du média" />}
          </section>

          {fileError && <p className={styles.error} role="alert">{fileError}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}

          <footer className={styles.dialogActions}>
            <button className={styles.secondaryButton} type="button" disabled={saving} onClick={onClose}>
              Annuler
            </button>
            <Button type="submit" disabled={saving || !keyIsValid || !file}>
              {saving ? 'Envoi…' : existing ? 'Remplacer le média' : 'Enregistrer le média'}
            </Button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default function Media() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogKey, setDialogKey] = useState('')
  const [feedback, setFeedback] = useState(null)

  const mediaQuery = useQuery({
    queryKey: MEDIA_KEY,
    queryFn: ({ signal }) => api('/api/media', { signal }),
    select: asList,
  })
  const uploadMutation = useMutation({
    mutationFn: ({ key, file }) => api(`/api/media/${encodeURIComponent(key)}`, { method: 'PUT', body: file }),
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: MEDIA_KEY })
      setDialogOpen(false)
      setFeedback({ type: 'success', message: `Le média « ${variables.key} » a été enregistré.` })
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (key) => api(`/api/media/${encodeURIComponent(key)}`, { method: 'DELETE' }),
    onSuccess: async (_, key) => {
      await queryClient.invalidateQueries({ queryKey: MEDIA_KEY })
      setFeedback({ type: 'success', message: `Le média « ${key} » a été supprimé.` })
    },
  })

  const media = mediaQuery.data ?? EMPTY_MEDIA
  const filteredMedia = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr')
    return media.filter((item) => !term || item.key.toLocaleLowerCase('fr').includes(term))
  }, [media, search])
  const errorMessage = [mediaQuery.error, uploadMutation.error, deleteMutation.error].find(Boolean)?.message

  function removeMedia(item) {
    if (!window.confirm(`Supprimer le média « ${item.key} » ? Les pages qui l’utilisent ne pourront plus l’afficher.`)) return
    setFeedback(null)
    deleteMutation.mutate(item.key)
  }

  return (
    <>
      <PageHeader
        title="Médias"
        description="Ajoutez, remplacez et gérez les images utilisées par le site."
        actions={
          <Button
            icon={<LuPlus aria-hidden="true" />}
            onClick={() => {
              setFeedback(null)
              uploadMutation.reset()
              setDialogKey('')
              setDialogOpen(true)
            }}
          >
            Ajouter un média
          </Button>
        }
      />

      <AdminToast event={feedback} type={feedback?.type} message={feedback?.message} onDismiss={() => setFeedback(null)} />
      {errorMessage && (
        <div className={styles.errorBanner} role="alert">
          <span>{errorMessage}</span>
          {mediaQuery.isError && <button type="button" onClick={() => mediaQuery.refetch()}>Réessayer</button>}
        </div>
      )}

      <section className={styles.toolbar} aria-label="Recherche des médias">
        <label className={styles.search}>
          <LuSearch aria-hidden="true" />
          <span className={styles.srOnly}>Rechercher un média</span>
          <input
            type="search"
            placeholder="Rechercher une clé…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <p className={styles.resultCount} aria-live="polite">
          {mediaQuery.isPending ? 'Chargement…' : `${filteredMedia.length} média${filteredMedia.length === 1 ? '' : 's'}`}
        </p>
      </section>

      {mediaQuery.isPending ? (
        <div className={styles.emptyState} role="status">Chargement des médias…</div>
      ) : mediaQuery.isError ? (
        <div className={styles.emptyState}><LuImage aria-hidden="true" /><p>Les médias n’ont pas pu être chargés.</p></div>
      ) : filteredMedia.length > 0 ? (
        <section className={styles.grid} aria-label="Bibliothèque de médias">
          {filteredMedia.map((item) => (
            <article className={styles.card} key={item.key}>
              <div className={styles.imageWrap}>
                <img src={mediaUrl(item.key)} alt={item.key} loading="lazy" />
              </div>
              <div className={styles.cardBody}>
                <h2 title={item.key}>{item.key}</h2>
                <p>{item.mimeType} · {formatSize(item.size)}</p>
                {item.updatedAt && <small>Mis à jour : {item.updatedAt}</small>}
                <div className={styles.cardActions}>
                  <button
                    className={styles.actionButton}
                    type="button"
                    onClick={() => {
                      setFeedback(null)
                      uploadMutation.reset()
                      setDialogKey(item.key)
                      setDialogOpen(true)
                    }}
                  >
                    <LuUpload aria-hidden="true" /> Remplacer
                  </button>
                  <button
                    className={`${styles.iconButton} ${styles.dangerButton}`}
                    type="button"
                    aria-label={`Supprimer ${item.key}`}
                    title="Supprimer"
                    disabled={deleteMutation.isPending}
                    onClick={() => removeMedia(item)}
                  >
                    <LuTrash2 aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className={styles.emptyState}>
          <LuImage aria-hidden="true" />
          <p>{search ? 'Aucun média ne correspond à cette recherche.' : 'Aucun média enregistré.'}</p>
        </div>
      )}

      {dialogOpen && (
        <MediaDialog
          key={dialogKey || 'new'}
          media={media}
          initialKey={dialogKey}
          saving={uploadMutation.isPending}
          error={uploadMutation.error?.message}
          onClose={() => setDialogOpen(false)}
          onSave={(key, file) => {
            setFeedback(null)
            uploadMutation.mutate({ key, file })
          }}
        />
      )}
    </>
  )
}
