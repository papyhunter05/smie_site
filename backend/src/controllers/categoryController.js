import * as categories from '../models/categoryModel.js'
import { requireObject } from '../utils/validation.js'
export function list(req, res) { res.json({ data: categories.listCategories() }) }
export function get(req, res) { res.json({ data: categories.getCategory(req.params.id) }) }
export function create(req, res) { res.status(201).json({ data: categories.createCategory(requireObject(req.body)) }) }
export function update(req, res) { res.json({ data: categories.updateCategory(req.params.id, requireObject(req.body)) }) }
export function remove(req, res) { categories.deleteCategory(req.params.id); res.status(204).end() }
