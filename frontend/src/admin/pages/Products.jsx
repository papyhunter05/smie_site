import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import {
  LuImage, LuPackage, LuPencil, LuPlus, LuSearch, LuStar, LuTrash2, LuUpload, LuX,
} from 'react-icons/lu'
import { api, asList } from '../api/client.js'
import slugify from '../utils/slugify.js'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../components/PageHeader.jsx'
import AdminList from '../components/AdminList.jsx'
import { AdminCard, AdminCardActions, AdminCardGrid } from '../components/AdminCards.jsx'
import AdminFeaturedToggle from '../components/AdminFeaturedToggle.jsx'
import AdminImage from '../components/AdminImage.jsx'
import AdminStats from '../components/AdminStats.jsx'
import AdminViewToggle from '../components/AdminViewToggle.jsx'
import styles from './Products.module.css'

const PRODUCTS_KEY = ['/api/produits']
const BRANDS_KEY = ['/api/marques']
const CATEGORIES_KEY = ['/api/categories']
const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
const PRODUCT_LIST_COLUMNS = [
  { key: 'product', label: 'Produit' },
  { key: 'brand', label: 'Marque' },
  { key: 'category', label: 'Catégorie' },
  { key: 'featured', label: 'Mise en avant' },
  { key: 'actions', label: 'Actions' },
]

function ProductActions({ product, busy, onEdit, onDelete }) {
  return (
    <>
      <button
        className={styles.iconButton}
        type="button"
        aria-label={`Modifier ${product.name}`}
        title="Modifier"
        onClick={() => onEdit(product)}
      >
        <LuPencil aria-hidden="true" />
      </button>
      <button
        className={`${styles.iconButton} ${styles.dangerButton}`}
        type="button"
        aria-label={`Supprimer ${product.name}`}
        title="Supprimer"
        disabled={busy}
        onClick={() => onDelete(product)}
      >
        <LuTrash2 aria-hidden="true" />
      </button>
    </>
  )
}

function ProductCard({ product, brandName, categoryName, busy, onEdit, onDelete, onToggleFeatured }) {
  const photoSrc = product.imageUrl ? `${API_BASE_URL}${product.imageUrl}` : ''

  return (
    <AdminCard className={styles.card}>
      <div className={styles.productCardMedia}>
        <AdminImage src={photoSrc} alt={product.name} className={styles.cardProductImage} fit="contain" />
        <AdminFeaturedToggle
          featured={product.featured}
          name={product.name}
          activeLabel="Retirer de la mise en avant"
          inactiveLabel="Mettre en avant"
          variant="floating"
          disabled={busy}
          onClick={() => onToggleFeatured(product)}
        />
      </div>
      <div className={styles.cardHeader}>
        <div className={styles.productHeading}>
          <h2 className={styles.productName}>{product.name}</h2>
          <p className={styles.slug}>{product.slug}</p>
        </div>
      </div>

      <div className={styles.details}>
        <span className={styles.taxonomy}>{brandName ?? 'Sans marque'}</span>
        <span className={styles.taxonomy}>{categoryName ?? 'Sans catégorie'}</span>
      </div>
      {product.description && <p className={styles.description}>{product.description}</p>}

      <AdminCardActions>
        <ProductActions
          product={product}
          busy={busy}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </AdminCardActions>
    </AdminCard>
  )
}

function ProductRow({ product, brandName, categoryName, busy, onEdit, onDelete, onToggleFeatured }) {
  const photoSrc = product.imageUrl ? `${API_BASE_URL}${product.imageUrl}` : ''

  return (
    <tr>
      <td className={styles.productCell} data-label="Produit">
        <div className={styles.productListInfo}>
          <AdminImage src={photoSrc} alt={product.name} className={styles.listPhoto} fit="cover" />
          <div className={styles.productHeading}>
            <h2 className={styles.productName}>{product.name}</h2>
            <p className={styles.slug}>{product.slug}</p>
          </div>
        </div>
      </td>
      <td data-label="Marque">{brandName ?? 'Sans marque'}</td>
      <td data-label="Catégorie">{categoryName ?? 'Sans catégorie'}</td>
      <td className={styles.featuredCell} data-label="Mise en avant">
        <AdminFeaturedToggle
          featured={product.featured}
          name={product.name}
          activeLabel="Retirer de la mise en avant"
          inactiveLabel="Mettre en avant"
          variant="inline"
          disabled={busy}
          onClick={() => onToggleFeatured(product)}
        />
      </td>
      <td className={styles.productActionsCell} data-label="Actions">
        <div className={styles.listActions}>
          <ProductActions
            product={product}
            busy={busy}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      </td>
    </tr>
  )
}

function ProductDialog({ product, brands, categories, saving, error, onClose, onSave }) {
  const [slugEdited, setSlugEdited] = useState(Boolean(product))
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [photoFailed, setPhotoFailed] = useState(false)
  const [removePhoto, setRemovePhoto] = useState(false)
  const [form, setForm] = useState(() => ({
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    description: product?.description ?? '',
    brand: product?.brand ?? '',
    category: product?.category ?? '',
    featured: product?.featured ?? false,
    orderIndex: product?.orderIndex ?? 0,
  }))
  const currentPhotoSrc = product?.imageUrl ? `${API_BASE_URL}${product.imageUrl}` : ''
  const photoSrc = photoPreview || (!removePhoto ? currentPhotoSrc : '')

  useEffect(() => () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview)
  }, [photoPreview])

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handlePhotoChange(event) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setPhotoFile(null)
      setPhotoPreview('')
      setPhotoError('Sélectionnez un fichier image valide.')
      setPhotoFailed(false)
      return
    }
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setPhotoError('')
    setPhotoFailed(false)
    setRemovePhoto(false)
  }

  function submit(event) {
    event.preventDefault()
    onSave(product?.id, {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      description: form.description.trim() || null,
      brand: form.brand || null,
      category: form.category || null,
      featured: form.featured,
      orderIndex: Number(form.orderIndex),
    }, { photoFile, removePhoto })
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
        aria-labelledby="product-dialog-title"
      >
        <header className={styles.dialogHeader}>
          <div>
            <h2 id="product-dialog-title">{product ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
            <p>Associez le produit à une marque et une catégorie si nécessaire.</p>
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
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Nom *</span>
              <input
                autoFocus
                required
                maxLength={180}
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
                maxLength={180}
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
              <span>Marque</span>
              <select value={form.brand} onChange={(event) => update('brand', event.target.value)}>
                <option value="">Aucune marque</option>
                {brands.map((brand) => (
                  <option value={brand.slug} key={brand.id}>{brand.name}</option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span>Catégorie</span>
              <select value={form.category} onChange={(event) => update('category', event.target.value)}>
                <option value="">Aucune catégorie</option>
                {categories.map((category) => (
                  <option value={category.slug} key={category.id}>{category.name}</option>
                ))}
              </select>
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
            <label className={`${styles.field} ${styles.fullWidth}`}>
              <span>Description</span>
              <textarea
                rows="3"
                maxLength={2000}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
              />
            </label>
          </div>

          <section className={styles.photoField} aria-label="Photo du produit">
            <div className={styles.photoFieldHeading}>
              <span>Photo du produit</span>
              <span className={styles.helpText}>PNG, JPG ou WebP</span>
            </div>
            <div className={styles.photoControls}>
              <div className={styles.photoPreview}>
                {photoSrc && !photoFailed
                  ? <img src={photoSrc} alt={`Aperçu de ${form.name || 'la photo du produit'}`} onError={() => setPhotoFailed(true)} />
                  : <LuImage aria-hidden="true" />}
              </div>
              <div className={styles.photoActions}>
                <label className={styles.actionButton}>
                  <LuUpload aria-hidden="true" />
                  <span>{photoFile ? 'Changer la sélection' : product?.imageUrl ? 'Changer la photo' : 'Ajouter une photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    aria-label={product?.imageUrl ? 'Choisir une nouvelle photo de produit' : 'Choisir une photo de produit'}
                    disabled={saving}
                    onChange={handlePhotoChange}
                  />
                </label>
                {photoFile && (
                  <button
                    className={styles.photoTextButton}
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setPhotoFile(null)
                      setPhotoPreview('')
                      setPhotoError('')
                      setPhotoFailed(false)
                    }}
                  >
                    Annuler la sélection
                  </button>
                )}
                {product?.imageUrl && !photoFile && (
                  <button
                    className={styles.photoTextButton}
                    type="button"
                    disabled={saving}
                    onClick={() => setRemovePhoto((value) => !value)}
                  >
                    {removePhoto ? 'Conserver la photo' : 'Retirer la photo'}
                  </button>
                )}
              </div>
            </div>
            {removePhoto && <p className={styles.helpText}>La photo sera supprimée après l’enregistrement.</p>}
            {photoError && <p className={styles.error} role="alert">{photoError}</p>}
          </section>

          <label className={styles.checkboxField}>
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => update('featured', event.target.checked)}
            />
            <span>Mettre ce produit en avant</span>
          </label>

          {error && <p className={styles.error} role="alert">{error}</p>}
          <footer className={styles.dialogActions}>
            <button className={styles.secondaryButton} type="button" disabled={saving} onClick={onClose}>
              Annuler
            </button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement…' : product ? 'Enregistrer' : 'Créer le produit'}
            </Button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default function Products() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [viewMode, setViewMode] = useState('list')
  const [searchParams, setSearchParams] = useSearchParams()
  const brandFilter = searchParams.get('brand') ?? ''
  const [dialogProduct, setDialogProduct] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const productsQuery = useQuery({
    queryKey: PRODUCTS_KEY,
    queryFn: ({ signal }) => api('/api/produits', { signal }),
    select: asList,
  })
  const brandsQuery = useQuery({
    queryKey: BRANDS_KEY,
    queryFn: ({ signal }) => api('/api/marques', { signal }),
    select: asList,
  })
  const categoriesQuery = useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: ({ signal }) => api('/api/categories', { signal }),
    select: asList,
  })
  const brands = brandsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const products = productsQuery.data ?? []

  const photoUploadMutation = useMutation({
    mutationFn: ({ id, file }) => api(`/api/produits/${id}/photo`, { method: 'PUT', body: file }),
  })
  const photoDeleteMutation = useMutation({
    mutationFn: (id) => api(`/api/produits/${id}/photo`, { method: 'DELETE' }),
  })
  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) => api(id ? `/api/produits/${id}` : '/api/produits', {
      method: id ? 'PUT' : 'POST',
      body: payload,
    }),
    onSuccess: async (response, variables) => {
      const savedProduct = response?.data
      if ((variables.photoFile || variables.removePhoto) && savedProduct) {
        setDialogProduct(savedProduct)
        if (variables.photoFile) {
          try {
            await photoUploadMutation.mutateAsync({ id: savedProduct.id, file: variables.photoFile })
          } catch (error) {
            setFeedback({
              type: 'error',
              message: `Le produit est enregistré, mais l’envoi de sa photo a échoué. ${error.message}`,
            })
            return
          }
        } else if (variables.removePhoto && savedProduct.imageUrl) {
          try {
            await photoDeleteMutation.mutateAsync(savedProduct.id)
          } catch (error) {
            setFeedback({
              type: 'error',
              message: `Le produit est enregistré, mais la suppression de sa photo a échoué. ${error.message}`,
            })
            return
          }
        }
      }
      await queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY })
      setFeedback({ type: 'success', message: variables.id ? 'Produit mis à jour.' : 'Produit créé.' })
      setDialogOpen(false)
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => api(`/api/produits/${id}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY })
      setFeedback({ type: 'success', message: 'Produit supprimé.' })
    },
  })
  const featuredMutation = useMutation({
    mutationFn: (product) => api(`/api/produits/${product.id}`, {
      method: 'PUT',
      body: { featured: !product.featured },
    }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY })
      setFeedback({ type: 'success', message: 'Mise en avant mise à jour.' })
    },
  })

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr')
    return (productsQuery.data ?? []).filter((product) => {
      const matchesTerm = !term || [product.name, product.slug, product.description]
        .some((value) => value?.toLocaleLowerCase('fr').includes(term))
      const matchesCategory = !categoryFilter || product.category === categoryFilter
      const matchesBrand = !brandFilter || product.brand === brandFilter
      return matchesTerm && matchesCategory && matchesBrand
    })
  }, [productsQuery.data, categoryFilter, brandFilter, search])

  const isFormDataLoading = brandsQuery.isPending || categoriesQuery.isPending
  const isFormDataError = brandsQuery.isError || categoriesQuery.isError
  const isPhotoBusy = photoUploadMutation.isPending || photoDeleteMutation.isPending
  const errorMessage = [
    productsQuery.error,
    brandsQuery.error,
    categoriesQuery.error,
    saveMutation.error,
    deleteMutation.error,
    featuredMutation.error,
  ].find(Boolean)?.message

  function openCreateDialog() {
    setFeedback(null)
    setDialogProduct(null)
    setDialogOpen(true)
    saveMutation.reset()
    photoUploadMutation.reset()
    photoDeleteMutation.reset()
  }

  function openEditDialog(product) {
    setFeedback(null)
    setDialogProduct(product)
    setDialogOpen(true)
    saveMutation.reset()
    photoUploadMutation.reset()
    photoDeleteMutation.reset()
  }

  function handleDelete(product) {
    if (window.confirm(`Supprimer le produit « ${product.name} » ?`)) {
      setFeedback(null)
      deleteMutation.mutate(product.id)
    }
  }

  function handleToggleFeatured(product) {
    setFeedback(null)
    featuredMutation.mutate(product)
  }

  return (
    <>
      <PageHeader
        title="Produits"
        description="Gérez les produits et leurs associations au catalogue."
        actions={
          <Button
            icon={<LuPlus aria-hidden="true" />}
            onClick={openCreateDialog}
            disabled={isFormDataLoading || isFormDataError}
          >
            Ajouter un produit
          </Button>
        }
      />

      <AdminStats
        label="Statistiques des produits"
        items={[
          { key: 'total', label: 'Produits enregistrés', value: productsQuery.isPending ? '…' : products.length, icon: <LuPackage aria-hidden="true" />, tone: 'blue' },
          { key: 'featured', label: 'Mis en avant', value: productsQuery.isPending ? '…' : products.filter((product) => product.featured).length, icon: <LuStar aria-hidden="true" />, tone: 'gold', fill: true },
          { key: 'photos', label: 'Avec une photo', value: productsQuery.isPending ? '…' : products.filter((product) => product.imageUrl).length, icon: <LuImage aria-hidden="true" />, tone: 'slate' },
        ]}
      />

      {feedback && (
        <p className={`${styles.feedback} ${feedback.type === 'error' ? styles.feedbackError : styles.feedbackSuccess}`} role="status">
          {feedback.message}
        </p>
      )}
      {errorMessage && (
        <div className={styles.errorBanner} role="alert">
          <span>{errorMessage}</span>
          {productsQuery.isError && (
            <button type="button" onClick={() => productsQuery.refetch()}>Réessayer</button>
          )}
        </div>
      )}

      <section className={styles.toolbar} aria-label="Filtres des produits">
        <label className={styles.search}>
          <LuSearch aria-hidden="true" />
          <span className={styles.srOnly}>Rechercher un produit</span>
          <input
            type="search"
            placeholder="Rechercher un produit…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className={styles.filter}>
          <span className={styles.srOnly}>Filtrer par catégorie</span>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="">Toutes les catégories</option>
            {categories.map((category) => (
              <option value={category.slug} key={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
        <label className={styles.filter}>
          <span className={styles.srOnly}>Filtrer par marque</span>
          <select
            value={brandFilter}
            onChange={(event) => {
              const nextParams = new URLSearchParams(searchParams)
              if (event.target.value) nextParams.set('brand', event.target.value)
              else nextParams.delete('brand')
              setSearchParams(nextParams, { replace: true })
            }}
          >
            <option value="">Toutes les marques</option>
            {brands.map((brand) => (
              <option value={brand.slug} key={brand.id}>{brand.name}</option>
            ))}
          </select>
        </label>
        <p className={styles.resultCount} aria-live="polite">
          {productsQuery.isPending ? 'Chargement…' : `${filteredProducts.length} produit${filteredProducts.length === 1 ? '' : 's'}`}
        </p>
        <AdminViewToggle value={viewMode} onChange={setViewMode} />
      </section>

      {productsQuery.isPending ? (
        <div className={styles.emptyState} role="status">Chargement des produits…</div>
      ) : productsQuery.isError ? (
        <div className={styles.emptyState}>
          <LuPackage aria-hidden="true" />
          <p>Les produits n’ont pas pu être chargés.</p>
        </div>
      ) : filteredProducts.length > 0 ? (
        viewMode === 'list' ? (
          <AdminList
            label="Liste des produits"
            tableClassName={styles.productTable}
            columns={PRODUCT_LIST_COLUMNS}
            items={filteredProducts}
            getItemKey={(product) => product.id}
            renderRow={(product, key) => (
              <ProductRow
                key={key}
                product={product}
                brandName={brands.find((brand) => brand.slug === product.brand)?.name}
                categoryName={categories.find((category) => category.slug === product.category)?.name}
                busy={featuredMutation.isPending || deleteMutation.isPending}
                onEdit={openEditDialog}
                onDelete={handleDelete}
                onToggleFeatured={handleToggleFeatured}
              />
            )}
          />
        ) : (
          <AdminCardGrid className={styles.grid} label="Produits en grille">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                brandName={brands.find((brand) => brand.slug === product.brand)?.name}
                categoryName={categories.find((category) => category.slug === product.category)?.name}
                busy={featuredMutation.isPending || deleteMutation.isPending}
                onEdit={openEditDialog}
                onDelete={handleDelete}
                onToggleFeatured={handleToggleFeatured}
              />
            ))}
          </AdminCardGrid>
        )
      ) : (
        <div className={styles.emptyState}>
          <LuPackage aria-hidden="true" />
          <p>{search || categoryFilter || brandFilter
            ? 'Aucun produit ne correspond à ces filtres.'
            : 'Aucun produit enregistré pour le moment.'}</p>
        </div>
      )}

      {dialogOpen && (
        <ProductDialog
          product={dialogProduct}
          brands={brands}
          categories={categories}
          saving={saveMutation.isPending || isPhotoBusy}
          error={saveMutation.error?.message ?? photoUploadMutation.error?.message ?? photoDeleteMutation.error?.message}
          onClose={() => setDialogOpen(false)}
          onSave={(id, payload, photoOptions) => {
            setFeedback(null)
            photoUploadMutation.reset()
            photoDeleteMutation.reset()
            saveMutation.mutate({ id, payload, ...photoOptions })
          }}
        />
      )}
    </>
  )
}
