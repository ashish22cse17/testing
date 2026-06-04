import { Router } from 'express'
import db from '../db.js'
import { authMiddleware } from './auth.js'

const router = Router()

router.get('/:targetId', authMiddleware, async (req, res) => {
  const rows = await db('comments as c')
    .join('users as u', 'c.author_id', 'u.id')
    .where('c.target_id', req.params.targetId)
    .select('c.*', 'u.username', 'u.color_in')
    .orderBy('c.planet_slot')
  res.json(rows)
})

router.post('/:targetId', authMiddleware, async (req, res) => {
  const { text, planet_slot } = req.body
  if (!text || planet_slot === undefined)
    return res.status(400).json({ error: 'text and planet_slot required' })
  if (text.length > 120)
    return res.status(400).json({ error: 'Max 120 characters' })

  // Prevent users from posting comments on their own galaxy
  if (Number(req.user.id) === Number(req.params.targetId))
    return res.status(400).json({ error: 'Cannot post comment to yourself' })

  try {
    await db('comments').insert({
      author_id: req.user.id,
      target_id: req.params.targetId,
      text,
      planet_slot
    })
    res.json({ ok: true })
  } catch {
    res.status(400).json({ error: 'Slot already taken' })
  }
})

router.delete('/:commentId', authMiddleware, async (req, res) => {
  await db('comments')
    .where('id', req.params.commentId)
    .where(function() {
      this.where('author_id', req.user.id).orWhere('target_id', req.user.id)
    }).delete()
  res.json({ ok: true })
})

export default router