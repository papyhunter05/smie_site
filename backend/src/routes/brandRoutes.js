import { Router } from 'express'
import * as controller from '../controllers/brandController.js'
import { imageBody } from '../middleware/imageBody.js'
import { requireAuth } from '../middleware/requireAuth.js'
const router = Router()
router.get('/', controller.list)
router.post('/', requireAuth, controller.create)
router.get('/:id/logo', controller.logo)
router.put('/:id/logo', requireAuth, imageBody, controller.putLogo)
router.delete('/:id/logo', requireAuth, controller.deleteLogo)
router.get('/:id', controller.get)
router.put('/:id', requireAuth, controller.update)
router.delete('/:id', requireAuth, controller.remove)
export default router
