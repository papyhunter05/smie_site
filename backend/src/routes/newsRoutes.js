import { Router } from 'express'
import * as controller from '../controllers/newsController.js'
import { imageBody } from '../middleware/imageBody.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()
router.get('/', controller.list)
router.get('/types', controller.types)
router.post('/', requireAuth, controller.create)
router.post('/:id/images', requireAuth, imageBody, controller.addImage)
router.get('/:id/images/:imageId', controller.imageById)
router.delete('/:id/images/:imageId', requireAuth, controller.removeImage)
router.get('/:id/image', controller.image)
router.put('/:id/image', requireAuth, imageBody, controller.putImage)
router.delete('/:id/image', requireAuth, controller.deleteImage)
router.get('/:id', controller.get)
router.put('/:id', requireAuth, controller.update)
router.delete('/:id', requireAuth, controller.remove)
export default router
