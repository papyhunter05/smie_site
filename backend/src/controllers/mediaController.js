import * as media from '../models/mediaModel.js'
import { HttpError } from '../utils/httpError.js'

export function list(req, res) { res.json({ data: media.listMedia() }) }
export function get(req, res) {
  const file = media.getMedia(req.params.key)
  res.type(file.mimeType).set('Cache-Control', 'public, max-age=0, must-revalidate').send(file.data)
}
export function put(req, res) {
  if (!Buffer.isBuffer(req.body) || !req.body.length) throw new HttpError(400, 'Envoyez un fichier image dans le corps de la requête.')
  const mime = req.get('content-type')?.split(';')[0]
  if (!mime?.startsWith('image/')) throw new HttpError(415, 'Le fichier doit être une image.')
  res.json({ data: media.putMedia(req.params.key, req.body, mime) })
}
export function remove(req, res) { media.deleteMedia(req.params.key); res.status(204).end() }
