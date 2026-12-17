import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { FastifyInstance } from 'fastify'
import { prepare } from '../db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads', 'presentations')

const ALLOWED_MIME_TYPES: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
}

type PresentationRow = {
    id: string
    user_id: string
    name: string
    data: string
    thumbnail: string | null
    revision: number
    created_at: string
    updated_at: string
}

type CreatePresentationBody = {
    name?: string
    data?: string
}

type UpdatePresentationBody = {
    name?: string
    data?: string
}

export default async function presentationRoutes(app: FastifyInstance): Promise<void> {
    app.get('/', { preHandler: [app.authenticate] }, async (request) => {
        const userId = request.user!.id

        const rows = prepare(
            `SELECT id, name, data, thumbnail, revision, created_at, updated_at
             FROM presentations
             WHERE user_id = ?
             ORDER BY updated_at DESC`,
        ).all(userId) as Omit<PresentationRow, 'user_id'>[]

        return rows
    })

    app.get<{ Params: { id: string } }>(
        '/:id',
        { preHandler: [app.authenticate] },
        async (request, reply) => {
            const userId = request.user!.id
            const { id } = request.params

            const row = prepare(
                `SELECT id, name, data, thumbnail, revision, created_at, updated_at
                 FROM presentations
                 WHERE id = ? AND user_id = ?`,
            ).get(id, userId) as Omit<PresentationRow, 'user_id'> | undefined

            if (!row) {
                return reply.status(404).send({ error: 'Презентация не найдена' })
            }

            return row
        },
    )

    app.post<{ Body: CreatePresentationBody }>(
        '/',
        { preHandler: [app.authenticate] },
        async (request, reply) => {
            const userId = request.user!.id
            const name = request.body?.name?.trim()
            const data = request.body?.data

            if (!name || !data) {
                return reply.status(400).send({ error: 'Поля name и data обязательны' })
            }

            const id = crypto.randomUUID()
            const now = new Date().toISOString()

            prepare(
                `INSERT INTO presentations (id, user_id, name, data, revision, created_at, updated_at)
                 VALUES (?, ?, ?, ?, 1, ?, ?)`,
            ).run(id, userId, name, data, now, now)

            return reply.status(201).send({
                id,
                name,
                data,
                thumbnail: null,
                revision: 1,
                created_at: now,
                updated_at: now,
            })
        },
    )

    app.post('/upload', async (request, reply) => {
        const file = await request.file()
        if (!file) {
            return reply.code(400).send({ error: 'Файл не передан' })
        }

        const ext = ALLOWED_MIME_TYPES[file.mimetype]
        if (!ext) {
            file.file.resume()
            return reply.code(400).send({
                error: 'Допустимы только изображения JPEG, PNG, GIF или WebP',
            })
        }

        let buffer: Buffer
        try {
            buffer = await file.toBuffer()
        } catch (err) {
            if ((err as { code?: string }).code === 'FST_REQ_FILE_TOO_LARGE') {
                return reply.code(413).send({
                    error: 'Размер файла не должен превышать 5 МБ',
                })
            }
            throw err
        }

        await fs.mkdir(UPLOADS_DIR, { recursive: true })
        const filename = `${crypto.randomUUID()}.${ext}`
        await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer)

        return reply.code(201).send({
            url: `/uploads/presentations/${filename}`,
        })
    })

    app.put<{ Params: { id: string }; Body: UpdatePresentationBody }>(
        '/:id',
        { preHandler: [app.authenticate] },
        async (request, reply) => {
            const userId = request.user!.id
            const { id } = request.params
            const { name, data } = request.body ?? {}

            const existing = prepare(
                'SELECT id, name, data, thumbnail, revision FROM presentations WHERE id = ? AND user_id = ?',
            ).get(id, userId) as Pick<PresentationRow, 'id' | 'name' | 'data' | 'thumbnail' | 'revision'> | undefined

            if (!existing) {
                return reply.status(404).send({ error: 'Презентация не найдена' })
            }

            const updates: string[] = []
            const values: unknown[] = []

            if (name !== undefined) {
                updates.push('name = ?')
                values.push(name)
            }
            if (data !== undefined) {
                updates.push('data = ?')
                values.push(data)
            }

            if (updates.length === 0) {
                return reply.status(400).send({ error: 'Нет полей для обновления' })
            }

            const now = new Date().toISOString()
            const nextRevision = existing.revision + 1
            updates.push('revision = ?')
            values.push(nextRevision)
            updates.push('updated_at = ?')
            values.push(now)
            values.push(id, userId)

            prepare(
                `UPDATE presentations SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
            ).run(...values)

            return {
                id,
                name: name ?? existing.name,
                data: data ?? existing.data,
                thumbnail: existing.thumbnail,
                revision: nextRevision,
                updated_at: now,
            }
        },
    )

    app.delete<{ Params: { id: string } }>(
        '/:id',
        { preHandler: [app.authenticate] },
        async (request, reply) => {
            const userId = request.user!.id
            const { id } = request.params

            const result = prepare(
                'DELETE FROM presentations WHERE id = ? AND user_id = ?',
            ).run(id, userId)

            if (result.changes === 0) {
                return reply.status(404).send({ error: 'Презентация не найдена' })
            }

            return reply.status(204).send()
        },
    )
}