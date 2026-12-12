import { Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AuthProvider from './auth/AuthProvider.jsx'
import RequireAuth from './auth/RequireAuth.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import ComingSoon from './components/ComingSoon.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Brands from './pages/Brands.jsx'
import Products from './pages/Products.jsx'
import Categories from './pages/Categories.jsx'
import SiteContent from './pages/SiteContent.jsx'
import Media from './pages/Media.jsx'
import styles from './AdminApp.module.css'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
})

export default function AdminApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {/* L'admin ne doit jamais apparaître dans Google */}
        <title>Administration | SMIE</title>
        <meta name="robots" content="noindex, nofollow" />

        <div className={styles.root}>
          <Routes>
            <Route path="connexion" element={<Login />} />
            <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
              <Route index element={<Dashboard />} />
              <Route path="marques" element={<Brands />} />
              <Route path="produits" element={<Products />} />
              <Route path="categories" element={<Categories />} />
              <Route path="textes/*" element={<SiteContent />} />
              <Route path="medias/*" element={<Media />} />
              <Route path="*" element={<ComingSoon title="Page introuvable" />} />
            </Route>
          </Routes>
        </div>
      </AuthProvider>
    </QueryClientProvider>
  )
}