import * as users from '../models/userModel.js'
import { HttpError } from '../utils/httpError.js'

function requireObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, 'Données invalides.')
  return value
}

export function list(req, res) { res.json({ data: users.listUsers() }) }
export function me(req, res) { res.json({ data: users.getPublicUser(req.user.id) }) }
export function updateMe(req, res) { res.json({ data: users.updateOwnAccount(req.user.id, requireObject(req.body)) }) }
export function create(req, res) { res.status(201).json({ data: users.createUser(requireObject(req.body)) }) }
export function remove(req, res) { users.deleteUser(req.params.id, req.user.id); res.status(204).end() }
