import { useEffect, useMemo, useRef, useState } from 'react'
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

function toLocalDateTimeValue(value) {
  const date = value ? new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`) : new Date()
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

function NewsDialog({ item, types, saving, error, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    type: item?.type ?? '', title: item?.title ?? '', text: item?.text ?? '',
    publishedAt: toLocalDateTimeValue(item?.publishedAt ?? item?.createdAt),
  }))
  const [newImages, setNewImages] = useState([])
  const [removedImageIds, setRemovedImageIds] = useState([])
  const [imageError, setImageError] = useState('')
  const previewUrls = useRef(new Set())
  const existingImages = item?.images ?? (item?.imageUrl ? [{ id: 'legacy', url: item.imageUrl }] : [])
  const keptImages = existingImages.filter((image) => !removedImageIds.includes(image.id))

  useEffect(() => () => previewUrls.current.forEach((preview) => URL.revokeObjectURL(preview)), [])

  function selectImages(event) {
    const files = [...(event.currentTarget.files ?? [])]
    event.currentTarget.value = ''
    if (!files.length) return
    if (files.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      setImageError('Choisissez des images JPEG, PNG ou WebP.')
      return
    }
    const available = 5 - keptImages.length - newImages.length
    if (files.length > available) {
      setImageError(`Vous pouvez ajouter ${Math.max(0, available)} photo${available === 1 ? '' : 's'} au maximum.`)
      return
    }
    setNewImages((current) => [...current, ...files.map((file) => {
      const preview = URL.createObjectURL(file)
      previewUrls.current.add(preview)
      return { file, preview }
    })])
    setImageError('')
  }

  function update(key, value) { setForm((current) => ({ ...current, [key]: value })) }

  function submit(event) {
    event.preventDefault()
    if (keptImages.length + newImages.length === 0) {
      setImageError('Ajoutez au moins une photo à cette actualité.')
      return
    }
    onSave(
      { type: form.type, title: form.title.trim(), text: form.text.trim(), publishedAt: new Date(form.publishedAt).toISOString() },
      newImages.map(({ file }) => file),
      removedImageIds.filter((id) => id !== 'legacy'),
    )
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
            <span>Date de publication *</span>
            <input
              type="datetime-local"
              required
              value={form.publishedAt}
              onChange={(event) => update('publishedAt', event.target.value)}
            />
            <small>Cette date sera affichée sur le site public.</small>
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
          <section className={styles.imageField} aria-label="Photos de l’actualité">
            <div className={styles.imageHeading}><span>Photos * ({keptImages.length + newImages.length}/5)</span><span>JPEG, PNG ou WebP</span></div>
            <div className={styles.photoGrid}>
              {keptImages.map((image, index) => <div className={styles.photoItem} key={image.id}>
                <img src={imageUrl(image.url)} alt={`Photo ${index + 1} de l’actualité`} />
                <button type="button" aria-label={`Retirer la photo ${index + 1}`} disabled={saving} onClick={() => setRemovedImageIds((current) => [...current, image.id])}><LuX aria-hidden="true" /></button>
              </div>)}
              {newImages.map((image, index) => <div className={styles.photoItem} key={image.preview}>
                <img src={image.preview} alt={`Nouvelle photo ${keptImages.length + index + 1}`} />
                <button type="button" aria-label={`Retirer la nouvelle photo ${index + 1}`} disabled={saving} onClick={() => { URL.revokeObjectURL(image.preview); previewUrls.current.delete(image.preview); setNewImages((current) => current.filter((_, currentIndex) => currentIndex !== index)) }}><LuX aria-hidden="true" /></button>
              </div>)}
            </div>
            <label className={styles.uploadButton}>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={saving || keptImages.length + newImages.length >= 5} onChange={selectImages} />
              <LuUpload aria-hidden="true" /> Ajouter des photos
            </label>
            <small>Jusqu’à 5 photos par actualité. Retirez une photo pour la remplacer.</small>
          </section>
          {imageError && <p className={styles.error} role="alert">{imageError}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <footer className={styles.dialogActions}>
            <button className={styles.cancelButton} type="button" disabled={saving} onClick={onClose}>Annuler</button>
            <Button type="submit" disabled={saving || !form.type || !form.title.trim() || !form.text.trim() || keptImages.length + newImages.length === 0}>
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
    mutationFn: async ({ id, payload, imageFiles, removedImageIds }) => {
      const response = await api(id ? `/api/actualites/${id}` : '/api/actualites', {
        method: id ? 'PUT' : 'POST', body: payload,
      })
      const saved = response?.data
      if (!saved) return saved
      try {
        for (const imageId of removedImageIds) {
          await api(`/api/actualites/${saved.id}/images/${imageId}`, { method: 'DELETE' })
        }
        for (const imageFile of imageFiles) {
          await api(`/api/actualites/${saved.id}/images`, { method: 'POST', body: imageFile })
        }
      } catch (uploadError) {
        if (!id) await api(`/api/actualites/${saved.id}`, { method: 'DELETE' }).catch(() => {})
        throw uploadError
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
        { key: 'images', label: 'Photos publiées', value: newsQuery.isPending ? '…' : items.reduce((count, item) => count + (item.imageCount ?? item.images?.length ?? Number(Boolean(item.imageUrl))), 0), icon: <LuImage aria-hidden="true" />, tone: 'gold' },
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
      {loading ? <div className={styles.state} role="status">Chargement des actualités…</div> : filteredItems.length ? (
        <section className={styles.grid} aria-label="Liste des actualités">
          {filteredItems.map((item) => (
            <article className={styles.card} key={item.id}>
              <div className={styles.thumb}>{item.imageUrl ? <img src={imageUrl(item.imageUrl)} alt="" loading="lazy" /> : <LuImage aria-hidden="true" />}{(item.imageCount ?? item.images?.length ?? 0) > 1 && <span className={styles.photoCount}>{item.imageCount ?? item.images.length} photos</span>}</div>
              <div className={styles.cardBody}>
                <div className={styles.meta}><span>{item.typeLabel}</span><time>{formatDate(item.publishedAt ?? item.createdAt)}</time></div>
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
      {dialogOpen && <NewsDialog key={dialogItem?.id ?? 'new'} item={dialogItem} types={types} saving={saveMutation.isPending} error={saveMutation.error?.message} onClose={() => setDialogOpen(false)} onSave={(payload, imageFiles, removedImageIds) => saveMutation.mutate({ id: dialogItem?.id, payload, imageFiles, removedImageIds })} />}
    </>
  )
}
