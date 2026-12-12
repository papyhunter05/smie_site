import * as brands from '../models/brandModel.js'
import { HttpError } from '../utils/httpError.js'
import { requireObject } from '../utils/validation.js'

export function list(req, res) {
  res.json({ data: brands.listBrands({ category: req.query.category, featured: req.query.featured === undefined ? undefined : req.query.featured === 'true' }) })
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
  if (!Buffer.isBuffer(req.body) || !req.body.length) throw new HttpError(400, 'Envoyez un fichier image dans le corps de la requête.')
  const mime = req.get('content-type')?.split(';')[0]
  if (!mime?.startsWith('image/')) throw new HttpError(415, 'Le fichier doit être une image.')
  brands.setBrandLogo(req.params.id, req.body, mime)
  res.status(200).json({ message: 'Logo enregistré.', url: `/api/marques/${req.params.id}/logo` })
}
export function deleteLogo(req, res) { brands.removeBrandLogo(req.params.id); res.status(204).end() }
