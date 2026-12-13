import { HttpError } from './httpError.js'

const MIME_SIGNATURES = {
  'image/jpeg': (data) => data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff,
  'image/png': (data) => data.length >= 8 && data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')),
  'image/webp': (data) => data.length >= 12
    && data.toString('ascii', 0, 4) === 'RIFF'
    && data.toString('ascii', 8, 12) === 'WEBP',
}

export function validateImageUpload(req) {
  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    throw new HttpError(400, 'Envoyez un fichier image dans le corps de la requête.')
  }
  const mime = req.get('content-type')?.split(';')[0].trim().toLowerCase()
  const matchesSignature = MIME_SIGNATURES[mime]
  if (!matchesSignature) {
    throw new HttpError(415, 'Formats image autorisés : JPEG, PNG et WebP.')
  }
  if (!matchesSignature(req.body)) {
    throw new HttpError(415, 'Le contenu du fichier ne correspond pas au format annoncé.')
  }
  return mime
}
