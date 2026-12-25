import express from 'express'
import { login, logout, signup, refreshToken, getMe } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

const router = express.Router()

router.post('/signup', signup)
router.post('/register', signup)
router.post('/login', login)
router.post('/refresh-token', refreshToken)
router.post('/logout', logout)
router.get('/me', requireAuth, getMe)

export default router
