import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LuCalendarDays, LuImage, LuNewspaper, LuPencil, LuPlus, LuTrash2, LuUpload, LuX } from 'react-icons/lu'
import { api, asList } from '../api/client.js'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../components/PageHeader.jsx'
import AdminStats from '../components/AdminStats.jsx'
import AdminToast from '../components/AdminToast.jsx'
import styles from './News.module.css'

const NEWS_KEY = ['/api/actualites']
const TYPES_KEY = ['/api/actualites/types']
const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
const imageUrl = (url) => `${API_BASE_URL.replace(/\/$/, '')}${url}`

function formatDate(value) {
  if (!value) return 'Date inconnue'
  const date = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date)
}

function NewsDialog({ item, types, saving, error, onClose, onSave }) {
  const [form, setForm] = useState(() => ({ type: item?.type ?? '', title: item?.title ?? '', text: item?.text ?? '' }))
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [imageError, setImageError] = useState('')
  const existingImage = item?.imageUrl ? imageUrl(item.imageUrl) : ''

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  function selectImage(event) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setImageError('Choisissez un fichier image valide.')
      setImageFile(null)
      setPreview('')
      return
    }
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
    setImageError('')
  }

  function update(key, value) { setForm((current) => ({ ...current, [key]: value })) }

  function submit(event) {
    event.preventDefault()
    if (!item && !imageFile) {
      setImageError('Ajoutez une image pour cette actualité.')
      return
    }
    onSave({ type: form.type, title: form.title.trim(), text: form.text.trim() }, imageFile)
  }

  return (
    <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose() }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="news-dialog-title">
        <header className={styles.dialogHeader}>
          <div>
            <h2 id="news-dialog-title">{item ? 'Modifier une actualité' : 'Ajouter une actualité'}</h2>
            <p>Le type et la date seront visibles sur le site public.</p>
          </div>
          <button className={styles.iconButton} type="button" aria-label="Fermer" disabled={saving} onClick={onClose}><LuX aria-hidden="true" /></button>
        </header>
        <form className={styles.form} onSubmit={submit}>
          <label className={styles.field}>
            <span>Type d’actualité *</span>
            <select required value={form.type} onChange={(event) => update('type', event.target.value)}>
              <option value="">Choisir un type</option>
              {types.map((type) => <option value={type.value} key={type.value}>{type.label}</option>)}
            </select>
          </label>
          <label className={styles.field}>
            <span>Titre *</span>
            <input autoFocus required maxLength={180} value={form.title} onChange={(event) => update('title', event.target.value)} />
          </label>
          <label className={styles.field}>
            <span>Texte *</span>
            <textarea required rows="9" maxLength={10000} value={form.text} onChange={(event) => update('text', event.target.value)} />
            <small>Les retours à la ligne seront conservés sur la page publique.</small>
          </label>
          <section className={styles.imageField} aria-label="Image de l’actualité">
            <div className={styles.imageHeading}><span>Image {item ? '(facultative si inchangée)' : '*'}</span><span>PNG, JPG ou WebP</span></div>
            {(preview || existingImage) && <img className={styles.preview} src={preview || existingImage} alt="Aperçu de l’actualité" />}
            <label className={styles.uploadButton}>
              <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={saving} onChange={selectImage} />
              <LuUpload aria-hidden="true" /> {imageFile ? 'Choisir une autre image' : item?.imageUrl ? 'Remplacer l’image' : 'Ajouter une image'}
            </label>
          </section>
          {imageError && <p className={styles.error} role="alert">{imageError}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <footer className={styles.dialogActions}>
            <button className={styles.cancelButton} type="button" disabled={saving} onClick={onClose}>Annuler</button>
            <Button type="submit" disabled={saving || !form.type || !form.title.trim() || !form.text.trim() || (!item && !imageFile)}>
              {saving ? 'Enregistrement…' : item ? 'Enregistrer les modifications' : 'Créer l’actualité'}
            </Button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default function News() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [dialogItem, setDialogItem] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const newsQuery = useQuery({ queryKey: NEWS_KEY, queryFn: ({ signal }) => api('/api/actualites', { signal }), select: asList })
  const typesQuery = useQuery({ queryKey: TYPES_KEY, queryFn: ({ signal }) => api('/api/actualites/types', { signal }), select: asList })
  const items = newsQuery.data ?? []
  const types = typesQuery.data ?? []

  const saveMutation = useMutation({
    mutationFn: async ({ id, payload, imageFile }) => {
      const response = await api(id ? `/api/actualites/${id}` : '/api/actualites', {
        method: id ? 'PUT' : 'POST', body: payload,
      })
      let saved = response?.data
      if (imageFile && saved) {
        try {
          const imageResponse = await api(`/api/actualites/${saved.id}/image`, { method: 'PUT', body: imageFile })
          saved = imageResponse?.data ?? saved
        } catch (error) {
          if (!id) await api(`/api/actualites/${saved.id}`, { method: 'DELETE' }).catch(() => {})
          throw error
        }
      }
      return saved
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: NEWS_KEY })
      setFeedback({ type: 'success', message: variables.id ? 'Actualité mise à jour.' : 'Actualité créée.' })
      setDialogOpen(false)
    },
    onError: (error) => setFeedback({ type: 'error', message: error.message }),
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => api(`/api/actualites/${id}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: NEWS_KEY })
      setFeedback({ type: 'success', message: 'Actualité supprimée.' })
    },
    onError: (error) => setFeedback({ type: 'error', message: error.message }),
  })

  const filteredItems = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr')
    return items.filter((item) => (!typeFilter || item.type === typeFilter)
      && (!term || `${item.title} ${item.text}`.toLocaleLowerCase('fr').includes(term)))
  }, [items, search, typeFilter])

  function openCreate() { setFeedback(null); saveMutation.reset(); setDialogItem(null); setDialogOpen(true) }
  function openEdit(item) { setFeedback(null); saveMutation.reset(); setDialogItem(item); setDialogOpen(true) }
  function remove(item) {
    if (!window.confirm(`Supprimer l’actualité « ${item.title} » ?`)) return
    setFeedback(null)
    deleteMutation.mutate(item.id)
  }

  const apiError = [newsQuery.error, typesQuery.error].find(Boolean)?.message
  const loading = newsQuery.isPending || typesQuery.isPending

  return (
    <>
      <PageHeader title="Actualités" description="Publiez et mettez à jour les actualités visibles sur le site." actions={<Button icon={<LuPlus aria-hidden="true" />} onClick={openCreate} disabled={loading || Boolean(apiError)}>Ajouter une actualité</Button>} />
      <AdminToast event={feedback} type={feedback?.type} message={feedback?.message} onDismiss={() => setFeedback(null)} />
      <AdminStats label="Statistiques des actualités" items={[
        { key: 'total', label: 'Actualités publiées', value: newsQuery.isPending ? '…' : items.length, icon: <LuNewspaper aria-hidden="true" />, tone: 'blue' },
        { key: 'images', label: 'Avec une image', value: newsQuery.isPending ? '…' : items.filter((item) => item.imageUrl).length, icon: <LuImage aria-hidden="true" />, tone: 'gold' },
        { key: 'types', label: 'Types disponibles', value: typesQuery.isPending ? '…' : types.length, icon: <LuCalendarDays aria-hidden="true" />, tone: 'slate' },
      ]} />
      {apiError && <div className={styles.errorBanner} role="alert">{apiError}</div>}
      <section className={styles.toolbar} aria-label="Recherche et filtres des actualités">
        <input type="search" aria-label="Rechercher une actualité" placeholder="Rechercher une actualité…" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Filtrer par type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
          <option value="">Tous les types</option>
          {types.map((type) => <option value={type.value} key={type.value}>{type.label}</option>)}
        </select>
        <span>{filteredItems.length} actualité{filteredItems.length === 1 ? '' : 's'}</span>
      </section>
      {loading ? <div className={styles.state}>Chargement des actualités…</div> : filteredItems.length ? (
        <section className={styles.grid} aria-label="Liste des actualités">
          {filteredItems.map((item) => (
            <article className={styles.card} key={item.id}>
              <div className={styles.thumb}>{item.imageUrl ? <img src={imageUrl(item.imageUrl)} alt="" loading="lazy" /> : <LuImage aria-hidden="true" />}</div>
              <div className={styles.cardBody}>
                <div className={styles.meta}><span>{item.typeLabel}</span><time>{formatDate(item.createdAt)}</time></div>
                <h2>{item.title}</h2>
                <p className={styles.excerpt}>{item.text}</p>
                <div className={styles.actions}>
                  <button type="button" onClick={() => openEdit(item)}><LuPencil aria-hidden="true" /> Modifier</button>
                  <button className={styles.deleteAction} type="button" disabled={deleteMutation.isPending} onClick={() => remove(item)}><LuTrash2 aria-hidden="true" /> Supprimer</button>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : <div className={styles.state}>{search || typeFilter ? 'Aucune actualité ne correspond à ces filtres.' : 'Aucune actualité pour le moment.'}</div>}
      {dialogOpen && <NewsDialog key={dialogItem?.id ?? 'new'} item={dialogItem} types={types} saving={saveMutation.isPending} error={saveMutation.error?.message} onClose={() => setDialogOpen(false)} onSave={(payload, imageFile) => saveMutation.mutate({ id: dialogItem?.id, payload, imageFile })} />}
    </>
  )
}
