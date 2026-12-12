import { useMemo } from 'react'
import { brands } from '../data/brands.js'

export default function useBrands({ featured = false, category } = {}) {
  return useMemo(() => {
    let list = brands
    if (featured) list = list.filter((b) => b.featured)
    if (category) list = list.filter((b) => b.categories.includes(category))
    return { brands: list, loading: false, error: null }
  }, [featured, category])
}