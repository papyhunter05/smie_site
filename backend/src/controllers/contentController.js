import * as content from '../models/contentModel.js'
export function list(req, res) { res.json({ data: content.listContent() }) }
export function get(req, res) { res.json({ data: content.getContent(req.params.key) }) }
export function upsert(req, res) { res.json({ data: content.upsertContent(req.params.key, req.body) }) }
export function remove(req, res) { content.deleteContent(req.params.key); res.status(204).end() }
