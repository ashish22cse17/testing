import knex from 'knex'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const db = knex({
  client: 'sqlite3',
  connection: { filename: join(__dirname, 'galaxy.db') },
  useNullAsDefault: true,
  pool: { min: 1, max: 1 }
})

export async function initDb() {
  const hasUsers = await db.schema.hasTable('users')
  if (!hasUsers) {
    await db.schema.createTable('users', t => {
      t.increments('id').primary()
      t.string('username').unique().notNullable()
      t.string('email').unique().notNullable()
      t.string('password').notNullable()
      t.string('color_in').notNullable().defaultTo('#ffa575')
      t.string('color_out').notNullable().defaultTo('#6a1599')
      t.integer('arms').notNullable().defaultTo(4)
      t.timestamp('created_at').defaultTo(db.fn.now())
    })
  }

  const hasFriendships = await db.schema.hasTable('friendships')
  if (!hasFriendships) {
    await db.schema.createTable('friendships', t => {
      t.increments('id').primary()
      t.integer('from_id').notNullable().references('id').inTable('users')
      t.integer('to_id').notNullable().references('id').inTable('users')
      t.string('status').notNullable().defaultTo('pending')
      t.timestamp('created_at').defaultTo(db.fn.now())
      t.unique(['from_id', 'to_id'])
    })
  }

  const hasComments = await db.schema.hasTable('comments')
  if (!hasComments) {
    await db.schema.createTable('comments', t => {
      t.increments('id').primary()
      t.integer('author_id').notNullable().references('id').inTable('users')
      t.integer('target_id').notNullable().references('id').inTable('users')
      t.string('text').notNullable()
      t.integer('planet_slot').notNullable()
      t.timestamp('created_at').defaultTo(db.fn.now())
      t.unique(['author_id', 'target_id', 'planet_slot'])
    })
  }
}

export default db