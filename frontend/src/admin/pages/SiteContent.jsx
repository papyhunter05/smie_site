import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LuFileText, LuPencil, LuPlus, LuSearch, LuTrash2, LuX } from 'react-icons/lu'
import { api, asList } from '../api/client.js'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../components/PageHeader.jsx'
import AdminToast from '../components/AdminToast.jsx'
import { getCompanyView } from '../../data/company.js'
import styles from './SiteContent.module.css'

const CONTENT_KEY = ['/api/contenus']
const DEFAULT_CONTENT_KEYS = new Set(['about', 'company', 'whyUs', 'howWeWork', 'homeHero', 'categoryHeroes', 'trades'])
const DEFAULT_CATEGORY_KEYS = new Set(['food', 'equipment'])
let nextEditorItemId = 0
const CONTENT_LABELS = {
  about: 'À propos de SMIE', company: 'Coordonnées et horaires',
  whyUs: 'Pourquoi choisir SMIE', howWeWork: 'Comment nous accompagnons nos clients',
  homeHero: 'Bannière de la page d’accueil', categoryHeroes: 'Bannières des catégories', trades: 'Secteurs d’activité',
}
const CONTENT_GROUPS = [
  { title: 'Pages et présentation', description: 'Les titres, textes et bannières visibles sur les pages du site.', keys: ['homeHero', 'about', 'categoryHeroes'] },
  { title: 'Activité et accompagnement', description: 'Les secteurs présentés et les raisons de choisir SMIE.', keys: ['trades', 'whyUs', 'howWeWork'] },
  { title: 'Informations pratiques', description: 'Les coordonnées et horaires affichés sur le site.', keys: ['company'] },
]
const FIELD_LABELS = {
  title: 'Titre', titleHighlight: 'Fin du titre', subtitle: 'Sous-titre', paragraphs: 'Paragraphes',
  cta: 'Bouton', href: 'Lien du bouton', to: 'Destination du bouton', label: 'Texte affiché', value: 'Valeur', pad: 'Nombre de chiffres',
  text: 'Texte', eyebrow: 'Petit titre', titleLines: 'Lignes du titre', tags: 'Mots-clés', showroom: 'Afficher le showroom',
  showStamp: 'Afficher le macaron', features: 'Services proposés', socials: 'Réseaux sociaux', address: 'Adresse',
  openingHours: 'Horaires d’ouverture', openDays: 'Jours d’ouverture', opensAt: 'Heure d’ouverture', closesAt: 'Heure de fermeture',
  locations: 'Lieux SMIE', location: 'Lieu', phone: 'Téléphone', email: 'Adresse e-mail',
  mapEmbedSrc: 'Lien de la carte intégrée', legal: 'Mentions légales', name: 'Nom', accent: 'Complément du titre',
  latitude: 'Latitude', longitude: 'Longitude',
  stockReferences: 'Références en stock',
  id: 'Identifiant', type: 'Type', orderIndex: 'Ordre d’affichage',
}
const FIELD_HINTS = {
  paragraphs: 'Chaque paragraphe est affiché séparément sur le site.',
  phone: 'Les liens d’appel et WhatsApp sont générés automatiquement à partir de ce numéro.',
  mapEmbedSrc: 'Lien d’intégration fourni par Google Maps. Laissez vide pour ne pas afficher la carte.',
  latitude: 'Coordonnée nord-sud en degrés décimaux, par exemple -18.87476.',
  longitude: 'Coordonnée est-ouest en degrés décimaux, par exemple 47.513509.',
  stockReferences: 'Nombre de références disponibles en stock.',
}

function labelFor(key) {
  return CONTENT_LABELS[key] ?? key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase())
}
function fieldLabel(key) {
  return FIELD_LABELS[key] ?? key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase())
}
const IMAGE_FIELDS = new Set(['image', 'images', 'sm', 'lg', 'src', 'alt', 'imageUrl', 'photo', 'logo'])
function isImageField(key) {
  return IMAGE_FIELDS.has(key)
}
function countTextValues(value) {
  if (typeof value === 'string') return value.trim() ? 1 : 0
  if (Array.isArray(value)) return value.reduce((count, item) => count + countTextValues(item), 0)
  if (value && typeof value === 'object') return Object.entries(value).reduce((count, [key, item]) => count + (isImageField(key) ? 0 : countTextValues(item)), 0)
  return 0
}
function getCardPreview(content) {
  const value = content.value ?? {}
  if (content.categoryKey) {
    const category = value[content.categoryKey] ?? {}
    return {
      title: category.titleLines?.[0] ?? category.eyebrow ?? content.cardTitle,
      highlight: category.titleLines?.[1], accent: 'red', subtitle: category.subtitle,
      excerpt: category.text, detail: content.cardTitle,
    }
  }
  if (content.key === 'about') return {
    title: value.title ?? 'À propos', highlight: value.titleHighlight, subtitle: value.subtitle,
    excerpt: Array.isArray(value.paragraphs) ? value.paragraphs[0] : '', detail: `${value.paragraphs?.length ?? 0} paragraphes`,
  }
  if (content.key === 'homeHero') return {
    title: value.titleLines?.[0] ?? value.title ?? 'Accueil', highlight: value.titleLines?.[1], accent: 'red',
    subtitle: value.eyebrow, excerpt: value.text, detail: 'Bannière de la page d’accueil',
  }
  if (content.key === 'company') {
    const company = getCompanyView(value)
    return {
      title: 'Coordonnées', highlight: 'et horaires', subtitle: [value.phone, value.email].filter(Boolean).join(' · '),
      excerpt: [...company.address, company.hours].filter(Boolean).join(' — '), detail: 'Informations de contact',
    }
  }
  if (Array.isArray(value)) {
    const first = value[0] ?? {}
    const title = content.key === 'trades' ? first.title : content.key === 'whyUs' ? 'Pourquoi' : content.key === 'howWeWork' ? 'Comment' : first.title ?? labelFor(content.key)
    const highlight = content.key === 'trades' ? first.accent : content.key === 'whyUs' ? 'nous choisir ?' : content.key === 'howWeWork' ? 'nous travaillons.' : undefined
    return {
      title, highlight, accent: 'green', subtitle: content.key === 'whyUs' ? first.title : content.key === 'howWeWork' ? first.title : first.text,
      excerpt: content.key === 'trades' ? first.text : value.length > 1 ? `${value.length} éléments au total` : '',
      detail: content.key === 'trades' ? `${value.length} secteurs` : `${value.length} éléments`,
    }
  }
  return { title: value.title ?? labelFor(content.key), highlight: value.titleHighlight, accent: 'green', subtitle: value.subtitle ?? value.eyebrow, excerpt: value.text, detail: 'Contenu du site' }
}
function formatUpdatedAt(value) {
  if (!value) return ''
  const date = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}
function expandContentSections(content) {
  if (content.key !== 'categoryHeroes' || !content.value || typeof content.value !== 'object') return [content]
  return Object.entries(content.value).map(([categoryKey]) => ({
    ...content,
    categoryKey,
    cardTitle: categoryKey === 'food' ? 'Produits alimentaires' : categoryKey === 'equipment' ? 'Équipement professionnel' : labelFor(categoryKey),
  }))
}
function emptyLike(value) {
  if (Array.isArray(value)) return []
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, emptyLike(item)]))
  if (typeof value === 'number') return 0
  if (typeof value === 'boolean') return false
  return ''
}
function previewLines(value, path = []) {
  if (typeof value === 'string' && value.trim()) return [{ label: path.map(fieldLabel).join(' · '), text: value }]
  if (typeof value === 'number' && path.length) return [{ label: path.map(fieldLabel).join(' · '), text: String(value) }]
  if (Array.isArray(value)) return value.flatMap((item, index) => previewLines(item, [...path, `Élément ${index + 1}`]))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, item]) => isImageField(key) ? [] : previewLines(item, [...path, key]))
  return []
}
function ContentValueEditor({ label, value, onChange, depth = 0 }) {
  const [items, setItems] = useState(() => Array.isArray(value) ? value.map(() => ({ id: ++nextEditorItemId, added: false })) : [])
  if (Array.isArray(value)) {
    return <section className={`${styles.editorGroup} ${depth === 0 ? styles.editorTopGroup : ''}`}>
      <div className={styles.groupHeading}><div><h3>{fieldLabel(label)}</h3><p>{FIELD_HINTS[label] || 'Ajoutez, modifiez ou retirez les éléments de cette liste.'}</p></div><span className={styles.itemCount}>{value.length}</span></div>
      <div className={styles.editorChildren}>
        {value.map((item, index) => <div className={styles.arrayItem} key={items[index]?.id}>
          <div className={styles.arrayItemContent}><div className={styles.itemNumber}>{fieldLabel(label)} {index + 1}</div><ContentValueEditor label={`Élément ${index + 1}`} value={item} depth={depth + 1} onChange={(next) => onChange(value.map((current, currentIndex) => currentIndex === index ? next : current))} /></div>
          {items[index]?.added && <button className={styles.removeItem} type="button" aria-label={`Supprimer l’élément ajouté ${index + 1}`} title="Supprimer cet élément ajouté" onClick={() => { setItems((current) => current.filter((_, currentIndex) => currentIndex !== index)); onChange(value.filter((_, currentIndex) => currentIndex !== index)) }}><LuTrash2 aria-hidden="true" /></button>}
        </div>)}
        <button className={styles.addItem} type="button" onClick={() => { setItems((current) => [...current, { id: ++nextEditorItemId, added: true }]); onChange([...value, emptyLike(value[0] ?? '')]) }}><LuPlus aria-hidden="true" /> Ajouter {label === 'paragraphs' ? 'un paragraphe' : 'un élément'}</button>
      </div>
    </section>
  }
  if (value && typeof value === 'object') {
    return <section className={`${styles.editorGroup} ${depth === 0 ? styles.editorTopGroup : styles.nestedGroup}`}>
      <div className=""><h3 className={styles.objectTitle}>{fieldLabel(label)}</h3>{depth === 0 && <p className={styles.groupHint}>Informations visibles sur le site public.</p>}</div>
      <div className={styles.editorChildren}>{Object.entries(value).filter(([key]) => !isImageField(key)).map(([key, item]) => <ContentValueEditor key={key} label={key} value={item} depth={depth + 1} onChange={(next) => onChange({ ...value, [key]: next })} />)}</div>
    </section>
  }
  if (typeof value === 'boolean') return <label className={styles.checkboxField}><input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} /><span>{fieldLabel(label)}</span></label>
  const multiline = typeof value === 'string' && (value.length > 100 || value.includes('\n'))
  return <label className={styles.field}><span>{fieldLabel(label)}{FIELD_HINTS[label] && <small>{FIELD_HINTS[label]}</small>}</span>{typeof value === 'number' ? <input type="number" step="any" value={value} onChange={(event) => onChange(Number(event.target.value))} /> : multiline ? <textarea rows={Math.min(8, Math.max(3, Math.ceil(value.length / 90)))} value={value ?? ''} onChange={(event) => onChange(event.target.value)} /> : <input value={value ?? ''} onChange={(event) => onChange(event.target.value)} />}</label>
}
function ContentDialog({ content, saving, onClose, onSave }) {
  const initialValue = content.categoryKey ? content.value[content.categoryKey] : content.value
  const [value, setValue] = useState(() => structuredClone(initialValue))
  const changed = JSON.stringify(value) !== JSON.stringify(initialValue)
  const preview = previewLines(value).slice(0, 12)
  function close() {
    if (changed && !window.confirm('Vos changements ne sont pas enregistrés. Voulez-vous vraiment fermer ?')) return
    onClose()
  }
  return <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) close() }}>
    <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="content-dialog-title">
      <header className={styles.dialogHeader}><div><span className={styles.dialogEyebrow}>Modification d’une section</span><h2 id="content-dialog-title">{content.cardTitle ?? labelFor(content.key)}</h2><p>Les changements seront publiés après votre enregistrement.</p></div><button className={styles.iconButton} type="button" aria-label="Fermer" disabled={saving} onClick={close}><LuX aria-hidden="true" /></button></header>
      <div className={styles.editor}><ContentValueEditor label={content.cardTitle ?? labelFor(content.key)} value={value} onChange={setValue} /><section className={styles.preview}><h3>Aperçu des textes</h3><p>Voici les textes qui seront utilisés après l’enregistrement.</p>{preview.length ? <div>{preview.map((line, index) => <article key={`${line.label}-${index}`}><span>{line.label}</span><p>{line.text}</p></article>)}</div> : <p className={styles.previewEmpty}>Aucun texte à afficher pour cette section.</p>}</section></div>
      <footer className={styles.dialogActions}><span className={styles.saveHint}>{changed ? 'Modifications non enregistrées' : 'Tout est à jour'}</span><button className={styles.secondaryButton} type="button" disabled={saving} onClick={close}>{changed ? 'Annuler' : 'Fermer'}</button><Button type="button" disabled={saving || !changed} onClick={() => onSave(content.key, value)}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button></footer>
    </section>
  </div>
}

export default function SiteContent() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [editingContent, setEditingContent] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const contentQuery = useQuery({ queryKey: CONTENT_KEY, queryFn: ({ signal }) => api('/api/contenus', { signal }), select: asList })
  const saveMutation = useMutation({
    mutationFn: ({ key, value }) => api(`/api/contenus/${encodeURIComponent(key)}`, { method: 'PUT', body: value }),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: CONTENT_KEY }); setEditingContent(null); setFeedback({ type: 'success', message: 'La section a bien été enregistrée.' }) },
  })
  const deleteMutation = useMutation({
    mutationFn: (key) => api(`/api/contenus/${encodeURIComponent(key)}`, { method: 'DELETE' }),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: CONTENT_KEY }); setFeedback({ type: 'success', message: 'La section a été supprimée.' }) },
  })
  const filteredContent = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr')
    const sections = (contentQuery.data ?? []).flatMap(expandContentSections)
    return sections.filter((content) => !term || `${content.key} ${content.cardTitle ?? labelFor(content.key)}`.toLocaleLowerCase('fr').includes(term))
  }, [contentQuery.data, search])
  const groupedContent = CONTENT_GROUPS.map((group) => ({ ...group, content: filteredContent.filter((item) => group.keys.includes(item.key)) })).filter((group) => group.content.length)
  const unknownContent = filteredContent.filter((item) => !CONTENT_GROUPS.some((group) => group.keys.includes(item.key)))
  const errorMessage = [contentQuery.error, saveMutation.error, deleteMutation.error].find(Boolean)?.message
  function removeContent(content) {
    const title = content.cardTitle ?? labelFor(content.key)
    if (!window.confirm(`Supprimer « ${title} » ? Cette section et ses données seront retirées du site.`)) return
    if (content.categoryKey) {
      const nextValue = { ...content.value }
      delete nextValue[content.categoryKey]
      setFeedback(null)
      saveMutation.mutate({ key: content.key, value: nextValue })
      return
    }
    setFeedback(null); deleteMutation.mutate(content.key)
  }
  function renderCard(content) {
    const preview = getCardPreview(content)
    const contentValue = content.categoryKey ? content.value[content.categoryKey] : content.value
    const fieldCount = countTextValues(contentValue)
    const title = content.cardTitle ?? labelFor(content.key)
    const canDelete = content.categoryKey
      ? !DEFAULT_CATEGORY_KEYS.has(content.categoryKey)
      : !DEFAULT_CONTENT_KEYS.has(content.key)
    return <article className={styles.card} key={`${content.key}-${content.categoryKey ?? 'section'}`}>
      <header className={styles.cardHeader}>
        <div className={styles.cardSection}><span className={styles.cardIcon}><LuFileText aria-hidden="true" /></span><h3>Section : {title}</h3></div>
        <div className={styles.cardActions}><button className={styles.iconButton} type="button" aria-label={`Modifier ${title}`} title="Modifier" onClick={() => { setFeedback(null); saveMutation.reset(); setEditingContent(content) }}><LuPencil aria-hidden="true" /></button>{canDelete && <button className={`${styles.iconButton} ${styles.dangerButton}`} type="button" aria-label={`Supprimer ${title}`} title="Supprimer" disabled={deleteMutation.isPending || saveMutation.isPending} onClick={() => removeContent(content)}><LuTrash2 aria-hidden="true" /></button>}</div>
      </header>
      <div className={styles.cardBody}>
        <div className={styles.cardContent}>
          <h4 className={`${styles.cardTitle} ${styles.cardTitleRed}`}><span className={styles.titlePrimary}>{preview.title}</span>{preview.highlight && <span className={styles.titleAccent}>{preview.highlight}</span>}</h4>
          {preview.subtitle && <p className={styles.cardSubtitle}>{preview.subtitle}</p>}
          {preview.excerpt && <p className={styles.cardExcerpt}>{preview.excerpt}</p>}
        </div>
        <footer className={styles.cardMeta}><span>{preview.detail} · {fieldCount} champ{fieldCount === 1 ? '' : 's'} modifiable{fieldCount === 1 ? '' : 's'}</span>{content.updatedAt && <time dateTime={content.updatedAt}>{formatUpdatedAt(content.updatedAt)}</time>}</footer>
      </div>
    </article>
  }
  return <>
    <PageHeader title="Textes du site" description="Retrouvez les informations par thème et modifiez-les sans toucher au code du site." />
    <AdminToast event={feedback} type={feedback?.type} message={feedback?.message} onDismiss={() => setFeedback(null)} />
    {errorMessage && <div className={styles.errorBanner} role="alert"><span>{errorMessage}</span>{contentQuery.isError && <button type="button" onClick={() => contentQuery.refetch()}>Réessayer</button>}</div>}
    <section className={styles.toolbar} aria-label="Recherche des textes du site"><label className={styles.search}><LuSearch aria-hidden="true" /><span className={styles.srOnly}>Rechercher une section</span><input type="search" placeholder="Ex. coordonnées, accueil…" value={search} onChange={(event) => setSearch(event.target.value)} /></label><p className={styles.resultCount} aria-live="polite">{contentQuery.isPending ? 'Chargement…' : `${filteredContent.length} section${filteredContent.length === 1 ? '' : 's'}`}</p></section>
    {contentQuery.isPending ? <div className={styles.emptyState} role="status">Chargement des sections…</div> : contentQuery.isError ? <div className={styles.emptyState}><LuFileText aria-hidden="true" /><p>Les contenus n’ont pas pu être chargés.</p></div> : filteredContent.length ? <div className={styles.groups}>{groupedContent.map((group) => <section className={styles.contentSection} key={group.title}><header className={styles.sectionHeader}><h2>{group.title}</h2><p>{group.description}</p></header><div className={styles.grid}>{group.content.map(renderCard)}</div></section>)}{unknownContent.length > 0 && <section className={styles.contentSection}><header className={styles.sectionHeader}><h2>Autres contenus</h2><p>Sections complémentaires enregistrées pour le site.</p></header><div className={styles.grid}>{unknownContent.map(renderCard)}</div></section>}</div> : <div className={styles.emptyState}><LuFileText aria-hidden="true" /><p>{search ? 'Aucune section ne correspond à cette recherche.' : 'Aucun contenu enregistré.'}</p></div>}
    {editingContent && <ContentDialog key={`${editingContent.key}-${editingContent.categoryKey ?? ''}`} content={editingContent} saving={saveMutation.isPending} onClose={() => setEditingContent(null)} onSave={(key, value) => { setFeedback(null); const nextValue = editingContent.categoryKey ? { ...editingContent.value, [editingContent.categoryKey]: value } : value; saveMutation.mutate({ key, value: nextValue }) }} />}
  </>
}
