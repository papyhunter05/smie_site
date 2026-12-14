import { Router } from 'express'
import { login, requireAuth } from '../middleware/requireAuth.js'
import * as users from '../controllers/userController.js'

const router = Router()
router.post('/login', login)
router.get('/me', requireAuth, users.me)
router.get('/users', requireAuth, users.list)
router.post('/users', requireAuth, users.create)
router.put('/users/me', requireAuth, users.updateMe)
router.delete('/users/:id', requireAuth, users.remove)
export default router
