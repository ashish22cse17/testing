import express from 'express'
import cors from 'cors'
import { initDb } from './db.js'
import authRoutes from './routes/auth.js'
import usersRoutes from './routes/users.js'
import friendsRoutes from './routes/friends.js'
import commentsRoutes from './routes/comments.js'

const app = express()
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

app.use('/api/auth',     authRoutes)
app.use('/api/users',    usersRoutes)
app.use('/api/friends',  friendsRoutes)
app.use('/api/comments', commentsRoutes)

initDb().then(() => {
  app.listen(3001, () => console.log('Galaxy server running on :3001'))
}).catch(err => {
  console.error('DB init failed:', err)
  process.exit(1)
})