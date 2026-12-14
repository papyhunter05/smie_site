import * as news from '../models/newsModel.js'
import { newsTypes } from '../config/newsTypes.js'
import { validateImageUpload } from '../utils/imageUpload.js'
import { requireObject } from '../utils/validation.js'

export function list(req, res) { res.json({ data: news.listNews() }) }
export function types(req, res) { res.json({ data: newsTypes }) }
export function get(req, res) { res.json({ data: news.getNews(req.params.id) }) }
export function create(req, res) { res.status(201).json({ data: news.createNews(requireObject(req.body)) }) }
export function update(req, res) { res.json({ data: news.updateNews(req.params.id, requireObject(req.body)) }) }
export function remove(req, res) { news.deleteNews(req.params.id); res.status(204).end() }

export function image(req, res) {
  const file = news.getNewsImage(req.params.id)
  res.type(file.mimeType).set('Cache-Control', 'public, max-age=0, must-revalidate').send(file.data)
}

export function imageById(req, res) {
  const file = news.getNewsImageById(req.params.id, req.params.imageId)
  res.type(file.mimeType).set('Cache-Control', 'public, max-age=0, must-revalidate').send(file.data)
}

export function putImage(req, res) {
  const mime = validateImageUpload(req)
  res.json({ data: news.setNewsImage(req.params.id, req.body, mime) })
}

export function addImage(req, res) {
  const mime = validateImageUpload(req)
  res.status(201).json({ data: news.addNewsImage(req.params.id, req.body, mime) })
}

export function deleteImage(req, res) { news.deleteNewsImage(req.params.id); res.status(204).end() }
export function removeImage(req, res) { news.deleteNewsImageById(req.params.id, req.params.imageId); res.status(204).end() }
