import { useMemo } from 'react'
import { brands } from '../data/brands.js'

export default function useBrands({ featured = false, category } = {}) {
  return useMemo(() => {
    let list = brands
    if (featured) list = list.filter((b) => b.featured)
    if (category === 'food') list = list.filter((b) => b.isAlimentaire)
    if (category === 'equipment') list = list.filter((b) => b.isEquipement)
    return { brands: list, loading: false, error: null }
  }, [featured, category])
}
