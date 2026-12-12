import { Router } from 'express'
import * as controller from '../controllers/contentController.js'
import { requireAuth } from '../middleware/requireAuth.js'
const router = Router()
router.get('/', controller.list)
router.get('/:key', controller.get)
router.put('/:key', requireAuth, controller.upsert)
router.delete('/:key', requireAuth, controller.remove)
export default router
