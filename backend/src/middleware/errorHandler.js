import { HttpError } from '../utils/httpError.js'

export function notFound(req, res) {
  res.status(404).json({ error: `Route introuvable : ${req.method} ${req.originalUrl}` })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error instanceof HttpError) return res.status(error.status).json({ error: error.message })
  if (error?.type === 'entity.too.large') return res.status(413).json({ error: 'Le fichier dépasse la taille maximale autorisée.' })
  if (error?.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON invalide.' })
  if (error?.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'Cette valeur existe déjà.' })
  if (error?.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') return res.status(409).json({ error: 'Cette donnée est encore utilisée.' })
  console.error(error)
  return res.status(500).json({ error: 'Erreur interne du serveur.' })
}
