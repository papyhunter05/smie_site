import { Router } from 'express'
import * as controller from '../controllers/mediaController.js'
import { imageBody } from '../middleware/imageBody.js'
import { requireAuth } from '../middleware/requireAuth.js'
const router = Router()
router.get('/', controller.list)
router.put('/:key', requireAuth, imageBody, controller.put)
router.get('/:key', controller.get)
router.delete('/:key', requireAuth, controller.remove)
export default router
