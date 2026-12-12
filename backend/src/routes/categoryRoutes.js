import { Router } from 'express'
import * as controller from '../controllers/categoryController.js'
import { requireAuth } from '../middleware/requireAuth.js'
const router = Router()
router.get('/', controller.list)
router.post('/', requireAuth, controller.create)
router.get('/:id', controller.get)
router.put('/:id', requireAuth, controller.update)
router.delete('/:id', requireAuth, controller.remove)
export default router
