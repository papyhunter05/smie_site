import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LuFolder, LuPencil, LuPlus, LuSearch, LuTrash2, LuX } from 'react-icons/lu'
import { api, asList } from '../api/client.js'
import slugify from '../utils/slugify.js'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../components/PageHeader.jsx'
import styles from './Categories.module.css'

const CATEGORIES_KEY = ['/api/categories']
const BRANDS_KEY = ['/api/marques']
const PRODUCTS_KEY = ['/api/produits']

function CategoryDialog({ category, saving, error, onClose, onSave }) {
  const [slugEdited, setSlugEdited] = useState(Boolean(category))
  const [form, setForm] = useState(() => ({
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    orderIndex: category?.orderIndex ?? 0,
  }))

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function submit(event) {
    event.preventDefault()
    onSave(category?.id, {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      orderIndex: Number(form.orderIndex),
    })
  }

  return (
    <div
      className={styles.dialogBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose()
      }}
    >
      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-dialog-title"
      >
        <header className={styles.dialogHeader}>
          <div>
            <h2 id="category-dialog-title">{category ? 'Modifier la catégorie' : 'Ajouter une catégorie'}</h2>
            <p>Le slug est utilisé dans les URLs et les associations du catalogue.</p>
          </div>
          <button
            className={styles.iconButton}
            type="button"
            aria-label="Fermer"
            disabled={saving}
            onClick={onClose}
          >
            <LuX aria-hidden="true" />
          </button>
        </header>

        <form className={styles.form} onSubmit={submit}>
          <label className={styles.field}>
            <span>Nom *</span>
            <input
              autoFocus
              required
              maxLength={120}
              value={form.name}
              onChange={(event) => {
                const name = event.target.value
                setForm((current) => ({
                  ...current,
                  name,
                  slug: slugEdited ? current.slug : slugify(name),
                }))
              }}
            />
          </label>
          <label className={styles.field}>
            <span>Identifiant URL *</span>
            <input
              required
              maxLength={120}
              pattern="[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*"
              title="Utilisez des lettres, des chiffres et des tirets."
              value={form.slug}
              onChange={(event) => {
                setSlugEdited(true)
                update('slug', event.target.value)
              }}
            />
          </label>
          <label className={styles.field}>
            <span>Ordre d’affichage</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.orderIndex}
              onChange={(event) => update('orderIndex', event.target.value)}
            />
          </label>

          {error && <p className={styles.error} role="alert">{error}</p>}
          <footer className={styles.dialogActions}>
            <button className={styles.secondaryButton} type="button" disabled={saving} onClick={onClose}>
              Annuler
            </button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement…' : category ? 'Enregistrer' : 'Créer la catégorie'}
            </Button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default function Categories() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [dialogCategory, setDialogCategory] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const categoriesQuery = useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: ({ signal }) => api('/api/categories', { signal }),
    select: asList,
  })
  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) => api(id ? `/api/categories/${id}` : '/api/categories', {
      method: id ? 'PUT' : 'POST',
      body: payload,
    }),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
        queryClient.invalidateQueries({ queryKey: BRANDS_KEY }),
        queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY }),
      ])
      setFeedback({ type: 'success', message: variables.id ? 'Catégorie mise à jour.' : 'Catégorie créée.' })
      setDialogOpen(false)
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => api(`/api/categories/${id}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
        queryClient.invalidateQueries({ queryKey: BRANDS_KEY }),
        queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY }),
      ])
      setFeedback({ type: 'success', message: 'Catégorie supprimée.' })
    },
  })

  const filteredCategories = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr')
    return (categoriesQuery.data ?? []).filter((category) =>
      !term || [category.name, category.slug].some((value) => value.toLocaleLowerCase('fr').includes(term)),
    )
  }, [categoriesQuery.data, search])

  const errorMessage = [categoriesQuery.error, saveMutation.error, deleteMutation.error].find(Boolean)?.message

  function openCreateDialog() {
    setFeedback(null)
    setDialogCategory(null)
    setDialogOpen(true)
    saveMutation.reset()
  }

  function openEditDialog(category) {
    setFeedback(null)
    setDialogCategory(category)
    setDialogOpen(true)
    saveMutation.reset()
  }

  function handleDelete(category) {
    const message = `Supprimer la catégorie « ${category.name} » ? Les associations de marques seront retirées et les produits concernés ne seront plus classés dans cette catégorie.`
    if (window.confirm(message)) {
      setFeedback(null)
      deleteMutation.mutate(category.id)
    }
  }

  return (
    <>
      <PageHeader
        title="Catégories"
        description="Organisez le catalogue en catégories de produits."
        actions={
          <Button
            icon={<LuPlus aria-hidden="true" />}
            onClick={openCreateDialog}
          >
            Ajouter une catégorie
          </Button>
        }
      />

      {feedback && (
        <p className={`${styles.feedback} ${feedback.type === 'error' ? styles.feedbackError : styles.feedbackSuccess}`} role="status">
          {feedback.message}
        </p>
      )}
      {errorMessage && (
        <div className={styles.errorBanner} role="alert">
          <span>{errorMessage}</span>
          {categoriesQuery.isError && (
            <button type="button" onClick={() => categoriesQuery.refetch()}>Réessayer</button>
          )}
        </div>
      )}

      <section className={styles.toolbar} aria-label="Recherche des catégories">
        <label className={styles.search}>
          <LuSearch aria-hidden="true" />
          <span className={styles.srOnly}>Rechercher une catégorie</span>
          <input
            type="search"
            placeholder="Rechercher une catégorie…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <p className={styles.resultCount} aria-live="polite">
          {categoriesQuery.isPending
            ? 'Chargement…'
            : `${filteredCategories.length} catégorie${filteredCategories.length === 1 ? '' : 's'}`}
        </p>
      </section>

      {categoriesQuery.isPending ? (
        <div className={styles.emptyState} role="status">Chargement des catégories…</div>
      ) : categoriesQuery.isError ? (
        <div className={styles.emptyState}>
          <LuFolder aria-hidden="true" />
          <p>Les catégories n’ont pas pu être chargées.</p>
        </div>
      ) : filteredCategories.length > 0 ? (
        <section className={styles.grid} aria-label="Liste des catégories">
          {filteredCategories.map((category) => (
            <article className={styles.card} key={category.id}>
              <div className={styles.cardIcon}><LuFolder aria-hidden="true" /></div>
              <div className={styles.cardContent}>
                <h2>{category.name}</h2>
                <p className={styles.slug}>{category.slug}</p>
                <p className={styles.order}>Ordre d’affichage : {category.orderIndex}</p>
              </div>
              <div className={styles.cardActions}>
                <button
                  className={styles.iconButton}
                  type="button"
                  aria-label={`Modifier ${category.name}`}
                  title="Modifier"
                  onClick={() => openEditDialog(category)}
                >
                  <LuPencil aria-hidden="true" />
                </button>
                <button
                  className={`${styles.iconButton} ${styles.dangerButton}`}
                  type="button"
                  aria-label={`Supprimer ${category.name}`}
                  title="Supprimer"
                  disabled={deleteMutation.isPending}
                  onClick={() => handleDelete(category)}
                >
                  <LuTrash2 aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className={styles.emptyState}>
          <LuFolder aria-hidden="true" />
          <p>{search ? 'Aucune catégorie ne correspond à cette recherche.' : 'Aucune catégorie enregistrée.'}</p>
        </div>
      )}

      {dialogOpen && (
        <CategoryDialog
          key={dialogCategory?.id ?? 'new'}
          category={dialogCategory}
          saving={saveMutation.isPending}
          error={saveMutation.error?.message}
          onClose={() => setDialogOpen(false)}
          onSave={(id, payload) => {
            setFeedback(null)
            saveMutation.mutate({ id, payload })
          }}
        />
      )}
    </>
  )
}
