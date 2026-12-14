import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  LuDatabase, LuImage, LuInfo, LuPencil, LuPlus, LuSearch, LuStar, LuTag, LuTrash2, LuUpload, LuX,
} from 'react-icons/lu'
import { Link } from 'react-router-dom'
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
import styles from './Brands.module.css'

const BRANDS_KEY = ['/api/marques']
const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
const businessLines = [
  { value: 'food', label: 'Alimentaire', flag: 'isAlimentaire' },
  { value: 'equipment', label: 'Équipement professionnel', flag: 'isEquipement' },
]
const BRAND_LIST_COLUMNS = [
  { key: 'brand', label: 'Marque' },
  { key: 'businessLines', label: 'Secteurs' },
  { key: 'products', label: 'Produits' },
  { key: 'favorite', label: 'Favori' },
  { key: 'actions', label: 'Actions' },
]

function BrandRow({ brand, busy, onInfo, onEdit, onDelete, onToggleFavorite }) {
  const logoSrc = brand.logoUrl ? `${API_BASE_URL}${brand.logoUrl}` : ''
  const lines = businessLines.filter(({ flag }) => brand[flag])
  const productCount = Number(brand.productCount ?? 0)

  return (
    <tr>
      <td className={styles.brandCell}>
        <div className={styles.brandInfo}>
          <AdminImage src={logoSrc} alt={`Logo ${brand.name}`} className={styles.logo} />
          <div className={styles.brandHeading}>
            <h2>
              <Link
                className={styles.brandName}
                to={`/admin/produits?brand=${encodeURIComponent(brand.slug)}`}
                aria-label={`Voir les produits de ${brand.name}`}
              >
                {brand.name}
              </Link>
            </h2>
          </div>
        </div>
      </td>
      <td className={styles.categoryCell} data-label="Secteurs">
        <div className={styles.categoryList}>
          {lines.length > 0
            ? lines.map(({ value, label }) => (
              <span className={styles.categoryLabel} key={value}>{label}</span>
            ))
            : <span className={styles.noCategory}>Aucun secteur</span>}
        </div>
      </td>
      <td className={styles.productsCell} data-label="Produits">
        <span>{productCount} {productCount === 1 ? 'produit' : 'produits'}</span>
      </td>
      <td className={styles.favoriteCell} data-label="Favori">
        <AdminFeaturedToggle
          featured={brand.featured}
          name={brand.name}
          activeLabel="Retirer des favoris"
          inactiveLabel="Ajouter aux favoris"
          variant="inline"
          disabled={busy}
          onClick={() => onToggleFavorite(brand)}
        />
      </td>
      <td className={styles.actionsCell} data-label="Actions">
        <div className={styles.rowActions}>
          <button
            className={styles.iconButton}
            type="button"
            aria-label={`Informations sur ${brand.name}`}
            title="Informations"
            onClick={() => onInfo(brand)}
          >
            <LuInfo aria-hidden="true" />
          </button>
          <button
            className={styles.iconButton}
            type="button"
            aria-label={`Modifier ${brand.name}`}
            title="Modifier"
            onClick={() => onEdit(brand)}
          >
            <LuPencil aria-hidden="true" />
          </button>
          <button
            className={`${styles.iconButton} ${styles.dangerButton}`}
            type="button"
            aria-label={`Supprimer ${brand.name}`}
            title="Supprimer"
            disabled={busy}
            onClick={() => onDelete(brand)}
          >
            <LuTrash2 aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  )
}

function BrandCard({ brand, busy, onInfo, onEdit, onDelete, onToggleFavorite }) {
  const logoSrc = brand.logoUrl ? `${API_BASE_URL}${brand.logoUrl}` : ''
  const lines = businessLines.filter(({ flag }) => brand[flag])
  const productCount = Number(brand.productCount ?? 0)

  return (
    <AdminCard className={styles.brandCard}>
      <div className={styles.brandCardMedia}>
        <AdminImage src={logoSrc} alt={`Logo ${brand.name}`} className={styles.brandCardLogo} />
        <AdminFeaturedToggle
          featured={brand.featured}
          name={brand.name}
          activeLabel="Retirer des favoris"
          inactiveLabel="Ajouter aux favoris"
          variant="floating"
          disabled={busy}
          onClick={() => onToggleFavorite(brand)}
        />
        <button
          className={`${styles.iconButton} ${styles.brandCardInfoButton}`}
          type="button"
          aria-label={`Informations sur ${brand.name}`}
          title="Informations"
          onClick={() => onInfo(brand)}
        >
          <LuInfo aria-hidden="true" />
        </button>
      </div>
      <div className={styles.brandCardInfo}>
        <h2 className={styles.brandCardName}>
          <Link
            to={`/admin/produits?brand=${encodeURIComponent(brand.slug)}`}
            aria-label={`Voir les produits de ${brand.name}`}
          >
            {brand.name}
          </Link>
        </h2>
        <div className={styles.brandCardMeta}>
          <span className={styles.brandProductCount}>
            <LuDatabase aria-hidden="true" />
            {productCount} {productCount === 1 ? 'produit' : 'produits'}
          </span>
          <div className={styles.brandCardCategories}>
            {lines.length > 0
              ? lines.map(({ value, label }) => (
                <span className={styles.brandCategory} key={value}>{label}</span>
              ))
              : <span className={styles.noCategory}>Aucun secteur</span>}
          </div>
        </div>
        {brand.description && (
          <p className={styles.brandCardDescription} title={brand.description}>
            {brand.description}
          </p>
        )}
      </div>
      <AdminCardActions className={styles.brandCardActions}>
        <button
          className={`${styles.iconButton} ${styles.brandCardAction}`}
          type="button"
          aria-label={`Modifier ${brand.name}`}
          title="Modifier"
          onClick={() => onEdit(brand)}
        >
          <LuPencil aria-hidden="true" />
          <span>Modifier</span>
        </button>
        <button
          className={`${styles.iconButton} ${styles.dangerButton} ${styles.brandCardAction}`}
          type="button"
          aria-label={`Supprimer ${brand.name}`}
          title="Supprimer"
          disabled={busy}
          onClick={() => onDelete(brand)}
        >
          <LuTrash2 aria-hidden="true" />
          <span>Supprimer</span>
        </button>
      </AdminCardActions>
    </AdminCard>
  )
}

function BrandInfoDialog({ brand, onClose }) {
  const logoSrc = brand.logoUrl ? `${API_BASE_URL}${brand.logoUrl}` : ''
  const lines = businessLines.filter(({ flag }) => brand[flag])
  const productCount = Number(brand.productCount ?? 0)

  return (
    <div
      className={styles.dialogBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="brand-info-title"
      >
        <header className={styles.dialogHeader}>
          <div>
            <h2 id="brand-info-title">Informations de la marque</h2>
            <p>{brand.name}</p>
          </div>
          <button
            className={styles.iconButton}
            type="button"
            aria-label="Fermer"
            onClick={onClose}
          >
            <LuX aria-hidden="true" />
          </button>
        </header>

        <div className={styles.form}>
          <section className={styles.logoField} aria-label="Logo de la marque">
            <div className={styles.logoFieldHeading}>
              <span>Logo de la marque</span>
            </div>
            <div className={styles.logoControls}>
              <div className={styles.logoPreview}>
                {logoSrc
                  ? <img src={logoSrc} alt={`Logo ${brand.name}`} />
                  : <LuImage aria-hidden="true" />}
              </div>
            </div>
          </section>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <span>Nom</span>
              <p className={styles.infoValue}>{brand.name}</p>
            </div>
            <div className={styles.field}>
              <span>Identifiant URL</span>
              <p className={styles.infoValue}>{brand.slug}</p>
            </div>
            <div className={styles.field}>
              <span>Secteurs</span>
              <p className={styles.infoValue}>{lines.map(({ label }) => label).join(' · ') || 'Aucun secteur'}</p>
            </div>
            <div className={styles.field}>
              <span>Ordre d’affichage</span>
              <p className={styles.infoValue}>{brand.orderIndex ?? '—'}</p>
            </div>
            <div className={styles.field}>
              <span>Mise en avant</span>
              <p className={styles.infoValue}>{brand.featured ? 'Oui' : 'Non'}</p>
            </div>
            <div className={styles.field}>
              <span>Produits associés</span>
              <p className={styles.infoValue}>{productCount}</p>
            </div>
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <span>Description</span>
              <p className={`${styles.infoValue} ${styles.infoDescription}`}>
                {brand.description || 'Aucune description renseignée.'}
              </p>
            </div>
          </div>


          <footer className={styles.dialogActions}>
            <Button type="button" onClick={onClose}>Fermer</Button>
          </footer>
        </div>
      </section>
    </div>
  )
}

function BrandDialog({ brand, saving, error, onClose, onSave }) {
  const [slugEdited, setSlugEdited] = useState(Boolean(brand))
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState('')
  const [logoError, setLogoError] = useState('')
  const [logoFailed, setLogoFailed] = useState(false)
  const [removeLogo, setRemoveLogo] = useState(false)
  const [form, setForm] = useState(() => ({
    name: brand?.name ?? '',
    slug: brand?.slug ?? '',
    isAlimentaire: brand?.isAlimentaire ?? true,
    isEquipement: brand?.isEquipement ?? false,
    description: brand?.description ?? '',
    featured: brand?.featured ?? false,
    orderIndex: brand?.orderIndex ?? 0,
  }))
  const currentLogoSrc = brand?.logoUrl ? `${API_BASE_URL}${brand.logoUrl}` : ''
  const logoSrc = logoPreview || (!removeLogo ? currentLogoSrc : '')

  useEffect(() => () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview)
  }, [logoPreview])

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleLogoChange(event) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setLogoFile(null)
      setLogoPreview('')
      setLogoError('Sélectionnez un fichier image valide.')
      setLogoFailed(false)
      return
    }
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
    setLogoError('')
    setLogoFailed(false)
    setRemoveLogo(false)
  }

  function submit(event) {
    event.preventDefault()
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      isAlimentaire: form.isAlimentaire,
      isEquipement: form.isEquipement,
      description: form.description.trim() || null,
      featured: form.featured,
      orderIndex: Number(form.orderIndex),
    }
    onSave(brand?.id, payload, { logoFile, removeLogo })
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
        aria-labelledby="brand-dialog-title"
      >
        <header className={styles.dialogHeader}>
          <div>
            <h2 id="brand-dialog-title">{brand ? 'Modifier la marque' : 'Ajouter une marque'}</h2>
            <p>Les champs marqués d’un astérisque sont obligatoires.</p>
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
            <label className={`${styles.field} ${styles.fullWidth}`}>
              <span>Description</span>
              <textarea
                rows="3"
                maxLength={1000}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
              />
            </label>
          </div>

          <section className={styles.logoField} aria-label="Photo de la marque">
            <div className={styles.logoFieldHeading}>
              <span>Photo de la marque</span>
              <span className={styles.helpText}>PNG, JPG ou WebP</span>
            </div>
            <div className={styles.logoControls}>
              <div className={styles.logoPreview}>
                {logoSrc && !logoFailed
                  ? <img src={logoSrc} alt={`Aperçu du logo ${form.name || 'de la marque'}`} onError={() => setLogoFailed(true)} />
                  : <LuImage aria-hidden="true" />}
              </div>
              <div className={styles.logoActions}>
                <label className={styles.actionButton}>
                  <LuUpload aria-hidden="true" />
                  <span>{logoFile ? 'Changer la sélection' : brand?.logoUrl ? 'Changer la photo' : 'Ajouter une photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    aria-label={brand?.logoUrl ? 'Choisir une nouvelle photo de marque' : 'Choisir une photo de marque'}
                    disabled={saving}
                    onChange={handleLogoChange}
                  />
                </label>
                {logoFile && (
                  <button
                    className={styles.logoTextButton}
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setLogoFile(null)
                      setLogoPreview('')
                      setLogoError('')
                      setLogoFailed(false)
                    }}
                  >
                    Annuler la sélection
                  </button>
                )}
                {brand?.logoUrl && !logoFile && (
                  <button
                    className={styles.logoTextButton}
                    type="button"
                    disabled={saving}
                    onClick={() => setRemoveLogo((value) => !value)}
                  >
                    {removeLogo ? 'Conserver le logo' : 'Retirer le logo'}
                  </button>
                )}
              </div>
            </div>
            {removeLogo && <p className={styles.helpText}>Le logo sera supprimé après l’enregistrement.</p>}
            {logoError && <p className={styles.error} role="alert">{logoError}</p>}
          </section>

          <fieldset className={styles.categoriesFieldset}>
            <legend>Secteurs de la marque *</legend>
            {businessLines.map(({ value, label, flag }) => (
              <div className={styles.categoryRow} key={value}>
                <label className={styles.checkboxField}>
                  <input type="checkbox" checked={form[flag]} onChange={(event) => update(flag, event.target.checked)} />
                  <span>{label}</span>
                </label>
              </div>
            ))}
            {!form.isAlimentaire && !form.isEquipement && <p className={styles.helpText}>Sélectionnez au moins un secteur.</p>}
          </fieldset>

          <label className={styles.checkboxField}>
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => update('featured', event.target.checked)}
            />
            <span>Mettre cette marque en avant</span>
          </label>

          {error && <p className={styles.error} role="alert">{error}</p>}
          <footer className={styles.dialogActions}>
            <button className={styles.secondaryButton} type="button" disabled={saving} onClick={onClose}>
              Annuler
            </button>
            <Button type="submit" disabled={saving || (!form.isAlimentaire && !form.isEquipement)}>
              {saving ? 'Enregistrement…' : brand ? 'Enregistrer' : 'Créer la marque'}
            </Button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default function Brands() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [businessLineFilter, setBusinessLineFilter] = useState('')
  const [favoriteFilter, setFavoriteFilter] = useState('all')
  const [viewMode, setViewMode] = useState('list')
  const [dialogBrand, setDialogBrand] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [infoBrand, setInfoBrand] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const brandsQuery = useQuery({
    queryKey: BRANDS_KEY,
    queryFn: ({ signal }) => api('/api/marques', { signal }),
    select: asList,
  })

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) => api(id ? `/api/marques/${id}` : '/api/marques', {
      method: id ? 'PUT' : 'POST',
      body: payload,
    }),
    onSuccess: async (response, variables) => {
      const savedBrand = response?.data
      if ((variables.logoFile || variables.removeLogo) && savedBrand) {
        setDialogBrand(savedBrand)
        if (variables.logoFile) {
          try {
            await logoUploadMutation.mutateAsync({ id: savedBrand.id, file: variables.logoFile })
          } catch (error) {
            setFeedback({
              type: 'error',
              message: `La marque est enregistrée, mais l’envoi de sa photo a échoué. ${error.message}`,
            })
            return
          }
        } else if (variables.removeLogo && savedBrand.logoUrl) {
          try {
            await logoDeleteMutation.mutateAsync(savedBrand.id)
          } catch (error) {
            setFeedback({
              type: 'error',
              message: `La marque est enregistrée, mais la suppression de sa photo a échoué. ${error.message}`,
            })
            return
          }
        }
      }
      await queryClient.invalidateQueries({ queryKey: BRANDS_KEY })
      setFeedback({ type: 'success', message: variables.id ? 'Marque mise à jour.' : 'Marque créée.' })
      setDialogOpen(false)
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => api(`/api/marques/${id}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BRANDS_KEY })
      setFeedback({ type: 'success', message: 'Marque supprimée.' })
    },
  })
  const logoUploadMutation = useMutation({
    mutationFn: ({ id, file }) => api(`/api/marques/${id}/logo`, { method: 'PUT', body: file }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BRANDS_KEY })
      setFeedback({ type: 'success', message: 'Logo enregistré.' })
    },
  })
  const logoDeleteMutation = useMutation({
    mutationFn: (id) => api(`/api/marques/${id}/logo`, { method: 'DELETE' }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BRANDS_KEY })
      setFeedback({ type: 'success', message: 'Logo supprimé.' })
    },
  })
  const favoriteMutation = useMutation({
    mutationFn: (brand) => api(`/api/marques/${brand.id}`, {
      method: 'PUT',
      body: { featured: !brand.featured },
    }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BRANDS_KEY })
      setFeedback({ type: 'success', message: 'Favori mis à jour.' })
    },
  })

  const brands = useMemo(() => brandsQuery.data ?? [], [brandsQuery.data])
  const favoritesCount = brands.filter((brand) => brand.featured).length
  const productsCount = brands.reduce((total, brand) => total + Number(brand.productCount ?? 0), 0)

  const filteredBrands = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr')
    return brands.filter((brand) => {
      const matchesTerm = !term || [brand.name, brand.slug, brand.description]
        .some((value) => value?.toLocaleLowerCase('fr').includes(term))
      const matchesLine = !businessLineFilter || Boolean(brand[businessLines.find(({ value }) => value === businessLineFilter)?.flag])
      const matchesFavorite = favoriteFilter === 'all' || brand.featured
      return matchesTerm && matchesLine && matchesFavorite
    })
  }, [brands, businessLineFilter, favoriteFilter, search])

  const isLogoBusy = logoUploadMutation.isPending || logoDeleteMutation.isPending
  const errorMessage = [
    brandsQuery.error,
    saveMutation.error,
    deleteMutation.error,
    favoriteMutation.error,
  ].find(Boolean)?.message

  function openCreateDialog() {
    setFeedback(null)
    setDialogBrand(null)
    setDialogOpen(true)
    saveMutation.reset()
    logoUploadMutation.reset()
    logoDeleteMutation.reset()
  }

  function openEditDialog(brand) {
    setFeedback(null)
    setDialogBrand(brand)
    setDialogOpen(true)
    saveMutation.reset()
    logoUploadMutation.reset()
    logoDeleteMutation.reset()
  }

  function openInfoDialog(brand) {
    setInfoBrand(brand)
  }

  function handleDelete(brand) {
    if (window.confirm(`Supprimer la marque « ${brand.name} » ?`)) {
      setFeedback(null)
      deleteMutation.mutate(brand.id)
    }
  }

  function handleToggleFavorite(brand) {
    setFeedback(null)
    favoriteMutation.mutate(brand)
  }

  return (
    <>
      <PageHeader
        title="Marques"
        description="Gérez les marques et leur présence dans le catalogue."
        actions={
          <Button
            className={styles.addButton}
            icon={<LuPlus aria-hidden="true" />}
            onClick={openCreateDialog}
          >
            Ajouter une marque
          </Button>
        }
      />

      <AdminToast event={feedback} type={feedback?.type} message={feedback?.message} onDismiss={() => setFeedback(null)} />
      {errorMessage && (
        <div className={styles.errorBanner} role="alert">
          <span>{errorMessage}</span>
          {brandsQuery.isError && (
            <button type="button" onClick={() => brandsQuery.refetch()}>Réessayer</button>
          )}
        </div>
      )}

      <AdminStats
        label="Statistiques des marques"
        items={[
          { key: 'active', label: 'Marques actives', value: brandsQuery.isPending ? '…' : brands.length, icon: <LuTag aria-hidden="true" />, tone: 'blue' },
          { key: 'favorites', label: 'Marques favorites', value: brandsQuery.isPending ? '…' : favoritesCount, icon: <LuStar aria-hidden="true" />, tone: 'gold', fill: true },
          { key: 'products', label: 'Produits des marques', value: brandsQuery.isPending ? '…' : productsCount.toLocaleString('fr-FR'), icon: <LuDatabase aria-hidden="true" />, tone: 'slate' },
        ]}
      />

      <section className={styles.toolbar} aria-label="Filtres des marques">
        <label className={styles.search}>
          <LuSearch aria-hidden="true" />
          <span className={styles.srOnly}>Rechercher une marque</span>
          <input
            type="search"
            placeholder="Rechercher une marque…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className={styles.filter}>
          <span className={styles.srOnly}>Filtrer par secteur</span>
          <select
            value={businessLineFilter}
            onChange={(event) => setBusinessLineFilter(event.target.value)}
          >
            <option value="">Tous les secteurs</option>
            {businessLines.map(({ value, label }) => (
              <option value={value} key={value}>{label}</option>
            ))}
          </select>
        </label>
        <div className={styles.favoriteFilters} role="group" aria-label="Filtrer par favoris">
          <button
            className={favoriteFilter === 'all' ? styles.filterActive : ''}
            type="button"
            aria-pressed={favoriteFilter === 'all'}
            onClick={() => setFavoriteFilter('all')}
          >
            Toutes
          </button>
          <button
            className={favoriteFilter === 'featured' ? styles.filterActive : ''}
            type="button"
            aria-pressed={favoriteFilter === 'featured'}
            onClick={() => setFavoriteFilter('featured')}
          >
            Favoris
          </button>
        </div>
        <AdminViewToggle value={viewMode} onChange={setViewMode} />
      </section>

      {brandsQuery.isPending ? (
        <div className={styles.emptyState} role="status">Chargement des marques…</div>
      ) : brandsQuery.isError ? (
        <div className={styles.emptyState}>
          <LuTag aria-hidden="true" />
          <p>Les marques n’ont pas pu être chargées.</p>
        </div>
      ) : filteredBrands.length > 0 && viewMode === 'grid' ? (
        <AdminCardGrid className={styles.brandGrid} label="Marques en grille">
          {filteredBrands.map((brand) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              busy={deleteMutation.isPending || favoriteMutation.isPending}
              onInfo={openInfoDialog}
              onEdit={openEditDialog}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </AdminCardGrid>
      ) : filteredBrands.length > 0 ? (
        <AdminList
          label="Liste des marques"
          tableClassName={styles.brandTable}
          columns={BRAND_LIST_COLUMNS}
          items={filteredBrands}
          getItemKey={(brand) => brand.id}
          renderRow={(brand, key) => (
            <BrandRow
              key={key}
              brand={brand}
              busy={deleteMutation.isPending || favoriteMutation.isPending}
              onInfo={openInfoDialog}
              onEdit={openEditDialog}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
        />
      ) : (
        <div className={styles.emptyState}>
          <LuTag aria-hidden="true" />
          <p>{search || businessLineFilter || favoriteFilter === 'featured'
            ? 'Aucune marque ne correspond à ces filtres.'
            : 'Aucune marque enregistrée.'}</p>
        </div>
      )}

      {dialogOpen && (
        <BrandDialog
          key={dialogBrand?.id ?? 'new'}
          brand={dialogBrand}
          saving={saveMutation.isPending || isLogoBusy}
          error={saveMutation.error?.message ?? logoUploadMutation.error?.message ?? logoDeleteMutation.error?.message}
          onClose={() => setDialogOpen(false)}
          onSave={(id, payload, logoOptions) => {
            setFeedback(null)
            logoUploadMutation.reset()
            logoDeleteMutation.reset()
            saveMutation.mutate({ id, payload, ...logoOptions })
          }}
        />
      )}
      {infoBrand && (
        <BrandInfoDialog
          brand={infoBrand}
          onClose={() => setInfoBrand(null)}
        />
      )}
    </>
  )
}
