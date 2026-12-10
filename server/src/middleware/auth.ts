import fp from 'fastify-plugin'
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import jwt from 'jsonwebtoken'

export type AuthUser = {
    id: string
    email: string
}

export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production'

declare module 'fastify' {
    interface FastifyInstance {
        authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>
    }

    interface FastifyRequest {
        user?: AuthUser
    }
}

async function authPluginFn(fastify: FastifyInstance): Promise<void> {
    fastify.decorate(
        'authenticate',
        async function (request: FastifyRequest, reply: FastifyReply) {
            const authHeader = request.headers.authorization

            if (!authHeader?.startsWith('Bearer ')) {
                return reply.status(401).send({ error: 'Unauthorized: No token provided' })
            }

            const token = authHeader.slice(7)

            try {
                const decoded = jwt.verify(token, JWT_SECRET) as AuthUser
                request.user = { id: decoded.id, email: decoded.email }
            } catch {
                return reply.status(401).send({ error: 'Unauthorized: Invalid token' })
            }
        },
    )
}

export const authPlugin = fp(authPluginFn)