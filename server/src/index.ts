import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import staticPlugin from '@fastify/static'
import multipart from '@fastify/multipart'
import { authPlugin } from './middleware/auth.js'
import authRoutes from './routes/auth.js'
import presentationRoutes from './routes/presentations.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsRoot = path.join(__dirname, '..', 'uploads')
fs.mkdirSync(path.join(uploadsRoot, 'presentations'), { recursive: true })

const app = Fastify({ logger: true })

await app.register(cors, {
    origin: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
})
await app.register(helmet, {
    crossOriginResourcePolicy: { policy: 'cross-origin' },
})
await app.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 },
})
await app.register(staticPlugin, {
    root: uploadsRoot,
    prefix: '/uploads/',
})
await app.register(authPlugin)

await app.register(authRoutes, { prefix: '/api/auth' })
await app.register(presentationRoutes, { prefix: '/api/presentations' })

const PORT = Number(process.env.PORT) || 3000

try {
    await app.listen({ port: PORT, host: '0.0.0.0' })
    console.log(`Server running on http://localhost:${PORT}`)
} catch (err) {
    app.log.error(err)
    process.exit(1)
}