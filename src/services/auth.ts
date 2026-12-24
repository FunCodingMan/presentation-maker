import { SERVER_URL } from './storage.js'

const API_BASE = `${SERVER_URL}/api`

interface AuthResponse {
    token: string
    user: { id: string; email: string }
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

async function register(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
        throw new Error(await getErrorMessage(res, 'Ошибка регистрации'))
    }

    const data = (await res.json()) as AuthResponse
    localStorage.setItem('token', data.token)
    return data
}

async function login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
        throw new Error(await getErrorMessage(res, 'Неверный email или пароль'))
    }

    const data = (await res.json()) as AuthResponse
    localStorage.setItem('token', data.token)
    return data
}

function logout(): void {
    localStorage.removeItem('token')
}

function getToken(): string | null {
    return localStorage.getItem('token')
}

function isAuthenticated(): boolean {
    return Boolean(getToken())
}

export { register, login, logout, getToken, isAuthenticated }
export type { AuthResponse }