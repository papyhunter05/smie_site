import { createHmac, timingSafeEqual } from 'node:crypto'
import * as users from '../models/userModel.js'
import { HttpError } from '../utils/httpError.js'

function secret() {
  const value = process.env.AUTH_SECRET
  if (!value || value.length < 32) throw new HttpError(503, 'Authentification non configurée côté serveur.')
  return value
}

function sign(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const data = `${header}.${body}`
  return `${data}.${createHmac('sha256', secret()).update(data).digest('base64url')}`
}

export function login(req, res, next) {
  try {
    const { username, password } = req.body || {}
    const user = users.findByUsername(username)
    if (!user || !users.verifyPassword(password, user.password_hash)) throw new HttpError(401, 'Identifiants invalides.')

    const now = Math.floor(Date.now() / 1000)
    const expiresIn = 8 * 60 * 60
    const token = sign({ sub: user.id_user, role: user.role, iat: now, exp: now + expiresIn })
    res.json({ token, tokenType: 'Bearer', expiresIn, user: { id: user.id_user, username: user.username, role: user.role } })
  } catch (error) { next(error) }
}

export function requireAuth(req, res, next) {
  try {
    const [scheme, token, extra] = (req.get('authorization') || '').split(' ')
    if (scheme !== 'Bearer' || !token || extra) throw new HttpError(401, 'Authentification requise.')
    const parts = token.split('.')
    if (parts.length !== 3) throw new HttpError(401, 'Jeton invalide ou expiré.')
    const data = `${parts[0]}.${parts[1]}`
    const expected = createHmac('sha256', secret()).update(data).digest()
    const supplied = Buffer.from(parts[2], 'base64url')
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) throw new HttpError(401, 'Jeton invalide ou expiré.')
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString())
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString())
    if (header.alg !== 'HS256' || payload.role !== 'admin' || !Number.isInteger(payload.sub) || !Number.isFinite(payload.exp) || payload.exp <= Date.now() / 1000) {
      throw new HttpError(401, 'Jeton invalide ou expiré.')
    }
    const user = users.findById(payload.sub)
    if (!user || user.role !== payload.role) throw new HttpError(401, 'Ce compte administrateur n’est plus disponible.')
    req.user = { id: user.id_user, username: user.username, role: user.role }
    next()
  } catch (error) {
    if (error instanceof HttpError) return next(error)
    return next(new HttpError(401, 'Jeton invalide ou expiré.'))
  }
}
