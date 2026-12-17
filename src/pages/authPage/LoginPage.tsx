import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LoginSchema } from '../../schemas/auth.js'
import { login } from '../../services/auth.js'
import { useAppDispatch } from '../../store/hooks.js'
import { setToast } from '../../store/slices/uiSlice.js'
import styles from './AuthPage.module.css'

function LoginPage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
    const [serverError, setServerError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setServerError(null)

        const parsed = LoginSchema.safeParse({ email, password })
        if (!parsed.success) {
            const nextErrors: { email?: string; password?: string } = {}
            parsed.error.issues.forEach((issue) => {
                const field = issue.path[0]
                if (field === 'email' || field === 'password') {
                    nextErrors[field] = issue.message
                }
            })
            setErrors(nextErrors)
            return
        }

        setErrors({})
        setIsLoading(true)
        try {
            await login(parsed.data.email, parsed.data.password)
            dispatch(setToast({ message: 'Добро пожаловать!', type: 'success' }))
            navigate('/', { replace: true })
        } catch (err) {
            setServerError(err instanceof Error ? err.message : 'Неверный email или пароль')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className={styles.container}>
            <form className={styles.card} onSubmit={handleSubmit} noValidate>
                <h1 className={styles.title}>Вход</h1>

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="login-email">Email</label>
                    <input
                        id="login-email"
                        type="email"
                        className={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="user@example.com"
                    />
                    {errors.email && <span className={styles.error}>{errors.email}</span>}
                </div>

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="login-password">Пароль</label>
                    <input
                        id="login-password"
                        type="password"
                        className={styles.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {errors.password && <span className={styles.error}>{errors.password}</span>}
                </div>

                {serverError && <div className={styles.error}>{serverError}</div>}

                <button type="submit" className={styles.submitBtn} disabled={isLoading}>
                    {isLoading ? 'Вход...' : 'Войти'}
                </button>

                <div className={styles.footer}>
                    Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
                </div>
            </form>
        </div>
    )
}

export { LoginPage }