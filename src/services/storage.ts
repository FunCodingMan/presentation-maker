import { getToken, logout } from './auth.js'

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000'
const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

function resolveMediaUrl(url: string): string {
    if (!url) return ''
    if (/^(https?:|data:|blob:)/i.test(url)) return url
    return `${SERVER_URL}${url.startsWith('/') ? url : `/${url}`}`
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

async function uploadImage(file: File): Promise<string> {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error('Поддерживаются только форматы JPEG, PNG, GIF и WebP')
    }

    if (file.size > MAX_FILE_SIZE) {
        throw new Error('Размер изображения не должен превышать 5 МБ')
    }

    const formData = new FormData()
    formData.append('file', file)

    const token = getToken()
    const headers: Record<string, string> = {}
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    const res = await fetch(`${SERVER_URL}/api/presentations/upload`, {
        method: 'POST',
        headers,
        body: formData,
    })

    if (res.status === 401) {
        logout()
        window.location.replace('/login')
        throw new Error('Сессия истекла, войдите снова')
    }

    if (!res.ok) {
        throw new Error(await getErrorMessage(res, 'Не удалось загрузить изображение'))
    }

    const data = (await res.json()) as { url: string }
    return data.url
}

export { SERVER_URL, resolveMediaUrl, uploadImage, ALLOWED_IMAGE_TYPES, MAX_FILE_SIZE }