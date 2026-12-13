import * as products from '../models/productModel.js'
import { HttpError } from '../utils/httpError.js'
import { validateImageUpload } from '../utils/imageUpload.js'
import { requireObject } from '../utils/validation.js'

export function list(req, res) {
  const featured = req.query.featured === undefined ? undefined : req.query.featured === 'true'
  res.json({ data: products.listProducts({ type: req.query.type, brand: req.query.brand, search: req.query.search, featured }) })
}
export function types(req, res) { res.json({ data: products.listProductTypes() }) }
export function get(req, res) { res.json({ data: products.getProduct(req.params.id) }) }
export function create(req, res) { res.status(201).json({ data: products.createProduct(requireObject(req.body)) }) }
export function update(req, res) { res.json({ data: products.updateProduct(req.params.id, requireObject(req.body)) }) }
export function featured(req, res) {
  if (typeof req.body?.featured !== 'boolean') throw new HttpError(400, 'Le champ « featured » doit être un booléen.')
  res.json({ data: products.updateProductFeatured(req.params.id, req.body.featured) })
}
export function remove(req, res) { products.deleteProduct(req.params.id); res.status(204).end() }
export function photo(req, res) {
  const image = products.getProductPhoto(req.params.id)
  res.type(image.mimeType).set('Cache-Control', 'public, max-age=0, must-revalidate').send(image.data)
}
export function putPhoto(req, res) {
  const mime = validateImageUpload(req)
  products.setProductPhoto(req.params.id, req.body, mime)
  res.status(200).json({ message: 'Photo enregistrée.', url: `/api/produits/${req.params.id}/photo` })
}
export function deletePhoto(req, res) { products.removeProductPhoto(req.params.id); res.status(204).end() }
