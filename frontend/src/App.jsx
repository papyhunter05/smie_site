import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import { SiteContentProvider } from './hooks/useSiteContent.js'

const Home = lazy(() => import('./pages/Home.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Products = lazy(() => import('./pages/Products.jsx'))
const CategoryPage = lazy(() => import('./pages/CategoryPage.jsx'))
const BrandPage = lazy(() => import('./pages/BrandPage.jsx'))
const TroppoBuonoPage = lazy(() => import('./pages/TroppoBuonoPage.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Actualites = lazy(() => import('./pages/Actualites.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route element={<SiteContentProvider><Layout /></SiteContentProvider>}>
          <Route path="/" element={<Home />} />
          <Route path="/qui-sommes-nous" element={<About />} />
          <Route path="/produits" element={<Products />} />
          <Route path="/produits/alimentaire" element={<CategoryPage key="food" category="food" />} />
          <Route path="/produits/equipement" element={<CategoryPage key="equipment" category="equipment" />} />
          <Route path="/marques" element={<Navigate to="/produits#brands-title" replace />} />
          <Route path="/marques/:slug" element={<BrandPage />} />
          <Route path="/troppo-buono" element={<TroppoBuonoPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/actualites" element={<Actualites />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
