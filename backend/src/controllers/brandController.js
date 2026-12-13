import * as brands from '../models/brandModel.js'
import { validateImageUpload } from '../utils/imageUpload.js'
import { requireObject } from '../utils/validation.js'

export function list(req, res) {
  res.json({ data: brands.listBrands({ businessLine: req.query.businessLine, featured: req.query.featured === undefined ? undefined : req.query.featured === 'true' }) })
}
export function get(req, res) { res.json({ data: brands.getBrand(req.params.id) }) }
export function create(req, res) { res.status(201).json({ data: brands.createBrand(requireObject(req.body)) }) }
export function update(req, res) { res.json({ data: brands.updateBrand(req.params.id, requireObject(req.body)) }) }
export function remove(req, res) { brands.deleteBrand(req.params.id); res.status(204).end() }
export function logo(req, res) {
  const image = brands.getBrandLogo(req.params.id)
  res.type(image.mimeType).set('Cache-Control', 'public, max-age=86400').send(image.data)
}
export function putLogo(req, res) {
  const mime = validateImageUpload(req)
  brands.setBrandLogo(req.params.id, req.body, mime)
  res.status(200).json({ message: 'Logo enregistré.', url: `/api/marques/${req.params.id}/logo` })
}
export function deleteLogo(req, res) { brands.removeBrandLogo(req.params.id); res.status(204).end() }
