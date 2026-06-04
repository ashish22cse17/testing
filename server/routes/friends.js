import { Router } from 'express'
import db from '../db.js'
import { authMiddleware } from './auth.js'

const router = Router()

router.get('/', authMiddleware, async (req, res) => {
  const uid = req.user.id
  const rows = await db('friendships as f')
    .join('users as u', function() {
      this.on(db.raw('CASE WHEN f.from_id = ? THEN f.to_id ELSE f.from_id END = u.id', [uid]))
    })
    .where(function() {
      this.where('f.from_id', uid).orWhere('f.to_id', uid)
    })
    .select('u.id','u.username','u.color_in','u.color_out','u.arms','f.status','f.from_id')
  res.json(rows)
})

router.post('/request/:toId', authMiddleware, async (req, res) => {
  const toId = parseInt(req.params.toId)
  const uid  = req.user.id
  if (toId === uid) return res.status(400).json({ error: 'Cannot add yourself' })

  const existing = await db('friendships')
    .where(function() {
      this.where({ from_id: uid, to_id: toId }).orWhere({ from_id: toId, to_id: uid })
    }).first()

  if (existing) return res.status(400).json({ error: 'Already exists' })

  const [{ c }] = await db('friendships')
    .where({ to_id: uid, status: 'accepted' })
    .count('* as c')
  if (c >= 7) return res.status(400).json({ error: 'Max 7 friends reached' })

  await db('friendships').insert({ from_id: uid, to_id: toId, status: 'pending' })
  res.json({ ok: true })
})

router.patch('/accept/:fromId', authMiddleware, async (req, res) => {
  const uid = req.user.id
  const [{ c }] = await db('friendships')
    .where({ to_id: uid, status: 'accepted' })
    .count('* as c')
  if (c >= 7) return res.status(400).json({ error: 'Max 7 friends reached' })

  await db('friendships')
    .where({ from_id: req.params.fromId, to_id: uid })
    .update({ status: 'accepted' })
  res.json({ ok: true })
})

router.delete('/:otherId', authMiddleware, async (req, res) => {
  const uid = req.user.id
  const oid = req.params.otherId
  await db('friendships')
    .where(function() {
      this.where({ from_id: uid, to_id: oid }).orWhere({ from_id: oid, to_id: uid })
    }).delete()
  res.json({ ok: true })
})

export default router