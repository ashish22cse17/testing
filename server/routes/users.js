import { Router } from 'express'
import db from '../db.js'
import { authMiddleware } from './auth.js'

const router = Router()

router.get('/', authMiddleware, async (req, res) => {
  const users = await db('users').select('id','username','color_in','color_out','arms','created_at')
  res.json(users)
})

router.get('/me', authMiddleware, async (req, res) => {
  const user = await db('users')
    .select('id','username','email','color_in','color_out','arms')
    .where({ id: req.user.id }).first()
  res.json(user)
})

router.get('/:id', authMiddleware, async (req, res) => {
  const user = await db('users')
    .select('id','username','color_in','color_out','arms','created_at')
    .where({ id: req.params.id }).first()
  if (!user) return res.status(404).json({ error: 'Not found' })
  res.json(user)
})

router.patch('/me/galaxy', authMiddleware, async (req, res) => {
  const { color_in, color_out, arms } = req.body
  await db('users').where({ id: req.user.id }).update({ color_in, color_out, arms })
  res.json({ ok: true })
})

export default router