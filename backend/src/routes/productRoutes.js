import { Router } from 'express'
import * as controller from '../controllers/productController.js'
import { imageBody } from '../middleware/imageBody.js'
import { requireAuth } from '../middleware/requireAuth.js'
const router = Router()
router.get('/', controller.list)
router.get('/types', controller.types)
router.post('/', requireAuth, controller.create)
router.get('/:id/photo', controller.photo)
router.put('/:id/photo', requireAuth, imageBody, controller.putPhoto)
router.delete('/:id/photo', requireAuth, controller.deletePhoto)
router.put('/:id/featured', requireAuth, controller.featured)
router.get('/:id', controller.get)
router.put('/:id', requireAuth, controller.update)
router.delete('/:id', requireAuth, controller.remove)
export default router
