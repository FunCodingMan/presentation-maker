import { getToken, logout } from './auth.js'

const SERVER_URL = 'http://localhost:3000'
const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

async function getErrorMessage(res: Response, fallback: string): Promise<string> {
    const body = (await res.json()) as { error?: string }
    if (body.error) return body.error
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
    return `${SERVER_URL}${data.url}`
}

export { uploadImage, ALLOWED_IMAGE_TYPES, MAX_FILE_SIZE }