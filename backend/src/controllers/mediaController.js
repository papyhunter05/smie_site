import * as media from '../models/mediaModel.js'
import { validateImageUpload } from '../utils/imageUpload.js'

export function list(req, res) { res.json({ data: media.listMedia() }) }
export function get(req, res) {
  const file = media.getMedia(req.params.key)
  res.type(file.mimeType).set('Cache-Control', 'public, max-age=0, must-revalidate').send(file.data)
}
export function put(req, res) {
  const mime = validateImageUpload(req)
  res.json({ data: media.putMedia(req.params.key, req.body, mime) })
}
export function remove(req, res) { media.deleteMedia(req.params.key); res.status(204).end() }
