import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import {
  LuImage, LuInfo, LuPackage, LuPencil, LuPlus, LuSearch, LuStar, LuTrash2, LuUpload, LuX,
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
import AdminToast from '../components/AdminToast.jsx'
import AdminViewToggle from '../components/AdminViewToggle.jsx'
import styles from './Products.module.css'

const PRODUCTS_KEY = ['/api/produits']
const BRANDS_KEY = ['/api/marques']
const TYPES_KEY = ['/api/produits/types']
const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
const PRODUCT_LIST_COLUMNS = [
  { key: 'product', label: 'Produit' },
  { key: 'brand', label: 'Marque' },
  { key: 'type', label: 'Type' },
  { key: 'featured', label: 'Mise en avant' },
  { key: 'actions', label: 'Actions' },
]

function replaceProductInCache(current, updatedProduct) {
  const replace = (items) => items.map((product) => product.id === updatedProduct.id ? updatedProduct : product)
  if (Array.isArray(current)) return replace(current)
  if (!current || typeof current !== 'object') return current
  for (const key of ['data', 'items', 'rows']) {
    if (Array.isArray(current[key])) return { ...current, [key]: replace(current[key]) }
  }
  return current
}

function ProductActions({ product, busy, onEdit, onDelete, labeled = false }) {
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
        {labeled && <span>Modifier</span>}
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
        {labeled && <span>Supprimer</span>}
      </button>
    </>
  )
}

function ProductCard({ product, brandName, typeName, busy, onInfo, onEdit, onDelete, onToggleFeatured }) {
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
        <button
          className={`${styles.iconButton} ${styles.productCardInfoButton}`}
          type="button"
          aria-label={`Informations sur ${product.name}`}
          title="Informations"
          onClick={() => onInfo(product)}
        >
          <LuInfo aria-hidden="true" />
        </button>
      </div>
      <div className={styles.cardHeader}>
        <div className={styles.productHeading}>
          <h2 className={styles.productName}>{product.name}</h2>
          <p className={styles.slug}>{product.slug}</p>
        </div>
      </div>

      <div className={styles.details}>
        <span className={styles.taxonomy}>{brandName ?? 'Sans marque'}</span>
        <span className={styles.taxonomy}>{typeName ?? 'À classer'}</span>
      </div>
      {product.description && <p className={styles.description}>{product.description}</p>}

      <AdminCardActions className={styles.productCardActions}>
        <ProductActions
          product={product}
          busy={busy}
          onEdit={onEdit}
          onDelete={onDelete}
          labeled
        />
      </AdminCardActions>
    </AdminCard>
  )
}

function ProductInfoDialog({ product, brandName, typeName, onClose }) {
  const photoSrc = product.imageUrl ? `${API_BASE_URL}${product.imageUrl}` : ''
  return (
    <div className={styles.dialogBackdrop} onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="product-info-title">
        <header className={styles.dialogHeader}>
          <div>
            <h2 id="product-info-title">Informations du produit</h2>
            <p>{product.name}</p>
          </div>
          <button className={styles.iconButton} type="button" aria-label="Fermer" onClick={onClose}>
            <LuX aria-hidden="true" />
          </button>
        </header>
        <div className={styles.form}>
          <div className={styles.productInfoPhoto}>
            {photoSrc ? <img src={photoSrc} alt={`Photo de ${product.name}`} /> : <LuImage aria-hidden="true" />}
          </div>
          <div className={styles.formGrid}>
            {[
              ['Nom', product.name], ['Identifiant URL', product.slug],
              ['Marque', brandName ?? 'Sans marque'], ['Type', typeName ?? 'À classer'],
              ['Ordre d’affichage', product.orderIndex ?? '—'], ['Mise en avant', product.featured ? 'Oui' : 'Non'],
              ['Description', product.description || 'Aucune description renseignée.'],
            ].map(([label, value]) => (
              <div className={styles.field} key={label}>
                <span>{label}</span>
                <p className={styles.infoValue}>{value}</p>
              </div>
            ))}
          </div>
          <footer className={styles.dialogActions}>
            <Button type="button" onClick={onClose}>Fermer</Button>
          </footer>
        </div>
      </section>
    </div>
  )
}

function ProductRow({ product, brandName, typeName, busy, onEdit, onDelete, onToggleFeatured }) {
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
      <td data-label="Type">{typeName ?? 'À classer'}</td>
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

function ProductDialog({ product, brands, types, lockedBrand, saving, error, onClose, onSave }) {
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
    brand: product?.brand ?? lockedBrand ?? '',
    type: product?.type ?? '',
    featured: product?.featured ?? false,
    orderIndex: product?.orderIndex ?? 0,
  }))
  const currentPhotoSrc = product?.imageUrl ? `${API_BASE_URL}${product.imageUrl}` : ''
  const photoSrc = photoPreview || (!removePhoto ? currentPhotoSrc : '')
  const selectedBrand = brands.find((brand) => brand.slug === form.brand)
  const availableTypes = types.filter((item) => item.businessLine === 'food' ? selectedBrand?.isAlimentaire : selectedBrand?.isEquipement)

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
      type: form.type || null,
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
            <p>Choisissez une marque et le type de produit correspondant à son secteur.</p>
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
              <span>{lockedBrand ? 'Marque (fixée)' : 'Marque *'}</span>
              <select required value={form.brand} disabled={Boolean(lockedBrand)} onChange={(event) => setForm((current) => ({ ...current, brand: event.target.value, type: '' }))}>
                {!lockedBrand && <option value="">Choisir une marque</option>}
                {brands.filter((brand) => !lockedBrand || brand.slug === lockedBrand).map((brand) => (
                  <option value={brand.slug} key={brand.id}>{brand.name}</option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span>Type du produit *</span>
              <select required value={form.type} onChange={(event) => update('type', event.target.value)} disabled={!selectedBrand}>
                <option value="">{selectedBrand ? 'Choisir un type' : 'Choisissez d’abord une marque'}</option>
                {availableTypes.map((item) => (
                  <option value={item.value} key={item.value}>{item.label}</option>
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
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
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
  const [typeFilter, setTypeFilter] = useState('')
  const [viewMode, setViewMode] = useState('list')
  const [searchParams, setSearchParams] = useSearchParams()
  const brandFilter = searchParams.get('brand') ?? ''
  const [dialogProduct, setDialogProduct] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [infoProduct, setInfoProduct] = useState(null)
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
  const typesQuery = useQuery({
    queryKey: TYPES_KEY,
    queryFn: ({ signal }) => api('/api/produits/types', { signal }),
    select: asList,
  })
  const brands = brandsQuery.data ?? []
  const selectedBrand = brands.find((brand) => brand.slug === brandFilter)
  const types = typesQuery.data ?? []
  const products = productsQuery.data ?? []
  const scopedProducts = selectedBrand
    ? products.filter((product) => product.brand === selectedBrand.slug)
    : products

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
    mutationFn: (product) => api(`/api/produits/${product.id}/featured`, {
      method: 'PUT',
      body: { featured: !product.featured },
    }),
    onSuccess: async (result) => {
      const updatedProduct = result?.data
      if (updatedProduct) {
        queryClient.setQueryData(PRODUCTS_KEY, (current) => replaceProductInCache(current, updatedProduct))
      }
      await queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY })
      setFeedback({ type: 'success', message: 'Mise en avant mise à jour.' })
    },
  })

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr')
    return (productsQuery.data ?? []).filter((product) => {
      const matchesTerm = !term || [product.name, product.slug, product.description]
        .some((value) => value?.toLocaleLowerCase('fr').includes(term))
      const matchesType = !typeFilter || product.type === typeFilter
      const matchesBrand = !brandFilter || product.brand === brandFilter
      return matchesTerm && matchesType && matchesBrand
    })
  }, [productsQuery.data, typeFilter, brandFilter, search])

  const isFormDataLoading = brandsQuery.isPending || typesQuery.isPending
  const isFormDataError = brandsQuery.isError || typesQuery.isError
  const isPhotoBusy = photoUploadMutation.isPending || photoDeleteMutation.isPending
  const errorMessage = [
    productsQuery.error,
    brandsQuery.error,
    typesQuery.error,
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
        title={selectedBrand ? `Produits · ${selectedBrand.name}` : 'Produits'}
        description={selectedBrand
          ? `Gérez les produits associés à la marque ${selectedBrand.name}.`
          : 'Gérez les produits et leurs associations au catalogue.'}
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
          { key: 'total', label: selectedBrand ? 'Produits de la marque' : 'Produits enregistrés', value: productsQuery.isPending ? '…' : scopedProducts.length, icon: <LuPackage aria-hidden="true" />, tone: 'blue' },
          { key: 'featured', label: 'Mis en avant', value: productsQuery.isPending ? '…' : scopedProducts.filter((product) => product.featured).length, icon: <LuStar aria-hidden="true" />, tone: 'gold', fill: true },
          { key: 'photos', label: 'Avec une photo', value: productsQuery.isPending ? '…' : scopedProducts.filter((product) => product.imageUrl).length, icon: <LuImage aria-hidden="true" />, tone: 'slate' },
        ]}
      />

      <AdminToast event={feedback} type={feedback?.type} message={feedback?.message} onDismiss={() => setFeedback(null)} />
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
          <span className={styles.srOnly}>Filtrer par type</span>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="">Tous les types</option>
            {types.map((item) => (
              <option value={item.value} key={item.value}>{item.label}</option>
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
                typeName={types.find((item) => item.value === product.type)?.label}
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
                typeName={types.find((item) => item.value === product.type)?.label}
                busy={featuredMutation.isPending || deleteMutation.isPending}
                onInfo={setInfoProduct}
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
          <p>{search || typeFilter || brandFilter
            ? 'Aucun produit ne correspond à ces filtres.'
            : 'Aucun produit enregistré pour le moment.'}</p>
        </div>
      )}

      {dialogOpen && (
        <ProductDialog
          product={dialogProduct}
          brands={brands}
          types={types}
          lockedBrand={brandFilter || undefined}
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
      {infoProduct && (
        <ProductInfoDialog
          product={infoProduct}
          brandName={brands.find((brand) => brand.slug === infoProduct.brand)?.name}
          typeName={types.find((item) => item.value === infoProduct.type)?.label}
          onClose={() => setInfoProduct(null)}
        />
      )}
    </>
  )
}
