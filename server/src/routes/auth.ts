import crypto from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { prepare } from '../db.js'
import { JWT_SECRET } from '../middleware/auth.js'

const SALT_ROUNDS = 10
const TOKEN_EXPIRES = '7d'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type AuthBody = {
    email?: string
    password?: string
}

type UserRow = {
    id: string
    email: string
    password: string
}

export default async function authRoutes(app: FastifyInstance): Promise<void> {
    app.post<{ Body: AuthBody }>('/register', async (request, reply) => {
        const email = request.body?.email?.trim().toLowerCase() ?? ''
        const password = request.body?.password ?? ''

        if (!email || !password) {
            return reply.status(400).send({ error: 'Email и пароль обязательны' })
        }
        if (!EMAIL_REGEX.test(email)) {
            return reply.status(400).send({ error: 'Некорректный формат email' })
        }
        if (password.length < 6) {
            return reply.status(400).send({ error: 'Пароль должен содержать минимум 6 символов' })
        }

        const existing = prepare('SELECT id FROM users WHERE email = ?').get(email)
        if (existing) {
            return reply.status(409).send({ error: 'Пользователь с таким email уже существует' })
        }

        const hash = await bcrypt.hash(password, SALT_ROUNDS)
        const id = crypto.randomUUID()

        prepare('INSERT INTO users (id, email, password) VALUES (?, ?, ?)').run(id, email, hash)

        const token = jwt.sign({ id, email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES })

        return reply.status(201).send({
            token,
            user: { id, email },
        })
    })

    app.post<{ Body: AuthBody }>('/login', async (request, reply) => {
        const email = request.body?.email?.trim().toLowerCase() ?? ''
        const password = request.body?.password ?? ''

        if (!email || !password) {
            return reply.status(400).send({ error: 'Email и пароль обязательны' })
        }

        const user = prepare('SELECT id, email, password FROM users WHERE email = ?').get(email) as
            | UserRow
            | undefined

        if (!user) {
            return reply.status(401).send({ error: 'Неверный email или пароль' })
        }

        const valid = await bcrypt.compare(password, user.password)
        if (!valid) {
            return reply.status(401).send({ error: 'Неверный email или пароль' })
        }

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
            expiresIn: TOKEN_EXPIRES,
        })

        return reply.send({
            token,
            user: { id: user.id, email: user.email },
        })
    })

    app.get('/me', { preHandler: [app.authenticate] }, async (request) => {
        return { user: request.user }
    })
}