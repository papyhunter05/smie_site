import siteAssetUrl from '../utils/siteAssetUrl.js'

let productsPromise
const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''

export function loadProducts() {
  if (!productsPromise) {
    productsPromise = fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/produits`)
      .then((response) => {
        if (!response.ok) throw new Error(`Le catalogue n’a pas pu être chargé (${response.status}).`)
        return response.json()
      })
      .then((payload) => {
        if (!Array.isArray(payload.data)) throw new Error('Réponse invalide de l’API du catalogue.')
        return payload.data.map((product) => ({
          ...product,
          image: product.imageUrl ? siteAssetUrl(product.imageUrl) : null,
        }))
      })
      .catch((error) => {
        productsPromise = null
        throw error
      })
  }
  return productsPromise
}