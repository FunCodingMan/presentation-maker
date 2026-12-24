import { PresentationSchema, type Presentation } from '../schemas/presentation.js'
import { getToken, logout } from './auth.js'
import { SERVER_URL } from './storage.js'

const API_BASE = `${SERVER_URL}/api`

type ServerPresentationRow = {
    id: string
    name: string
    data: string
    thumbnail?: string | null
    revision?: number
    created_at?: string
    updated_at?: string
}

function getAuthHeaders(includeJson = true): HeadersInit {
    const token = getToken()
    const headers: Record<string, string> = {}

    if (includeJson) {
        headers['Content-Type'] = 'application/json'
    }
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    return headers
}

async function getErrorMessage(res: Response, fallback: string): Promise<string> {
    try {
        const body = (await res.json()) as { error?: string }
        if (body.error) return body.error
    } catch {
        // ответ не JSON
    }
    return fallback
}

async function ensureOk(res: Response, fallback: string): Promise<void> {
    if (res.status === 401) {
        logout()
        window.location.replace('/login')
        throw new Error('Сессия истекла, войдите снова')
    }

    if (!res.ok) {
        throw new Error(await getErrorMessage(res, fallback))
    }
}

function parseServerRow(row: ServerPresentationRow): Presentation {
    const parsedData = JSON.parse(row.data) as {
        slides?: unknown
        activeSlideId?: unknown
    }
    const candidate = {
        id: row.id,
        name: row.name,
        slides: Array.isArray(parsedData?.slides) ? parsedData.slides : [],
        activeSlideId:
            typeof parsedData?.activeSlideId === 'string'
                ? parsedData.activeSlideId
                : undefined,
    }

    const result = PresentationSchema.safeParse(candidate)
    if (!result.success) {
        const details = result.error.issues.map((i) => i.message).join(', ')
        throw new Error(`Некорректные данные презентации с сервера: ${details}`)
    }

    return result.data
}

function validateBeforeSend(presentation: Presentation): Presentation {
    const result = PresentationSchema.safeParse(presentation)
    if (!result.success) {
        const details = result.error.issues.map((i) => i.message).join(', ')
        throw new Error(`Ошибка валидации презентации: ${details}`)
    }
    return result.data
}

async function getPresentations(): Promise<Presentation[]> {
    const res = await fetch(`${API_BASE}/presentations`, {
        headers: getAuthHeaders(false),
    })

    await ensureOk(res, 'Не удалось загрузить список презентаций')

    const rows = (await res.json()) as ServerPresentationRow[]
    return rows.map(parseServerRow)
}

async function getPresentation(id: string): Promise<Presentation> {
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
        headers: getAuthHeaders(false),
    })

    await ensureOk(res, 'Не удалось загрузить презентацию')

    const row = (await res.json()) as ServerPresentationRow
    return parseServerRow(row)
}

async function createPresentation(presentation: Presentation): Promise<Presentation> {
    const valid = validateBeforeSend(presentation)

    const res = await fetch(`${API_BASE}/presentations`, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
            name: valid.name,
            data: JSON.stringify({ slides: valid.slides, activeSlideId: valid.activeSlideId }),
        }),
    })

    await ensureOk(res, 'Не удалось создать презентацию')

    const row = (await res.json()) as ServerPresentationRow
    return parseServerRow(row)
}

async function updatePresentation(presentation: Presentation): Promise<Presentation> {
    const valid = validateBeforeSend(presentation)

    const res = await fetch(`${API_BASE}/presentations/${valid.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
            name: valid.name,
            data: JSON.stringify({ slides: valid.slides, activeSlideId: valid.activeSlideId }),
        }),
    })

    await ensureOk(res, 'Не удалось сохранить презентацию')

    const row = (await res.json()) as ServerPresentationRow
    return parseServerRow(row)
}

async function savePresentation(presentation: Presentation): Promise<Presentation> {
    if (presentation.id) {
        return updatePresentation(presentation)
    }
    return createPresentation(presentation)
}

async function deletePresentation(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
    })

    await ensureOk(res, 'Не удалось удалить презентацию')
}

export {
    getPresentations,
    getPresentation,
    createPresentation,
    updatePresentation,
    savePresentation,
    deletePresentation,
}