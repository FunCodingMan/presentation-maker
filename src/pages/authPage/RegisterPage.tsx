import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { RegisterSchema } from '../../schemas/auth.js'
import { register } from '../../services/auth.js'
import { useAppDispatch } from '../../store/hooks.js'
import { setToast } from '../../store/slices/uiSlice.js'
import styles from './AuthPage.module.css'

function RegisterPage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [passwordConfirm, setPasswordConfirm] = useState('')
    const [errors, setErrors] = useState<{
        email?: string
        password?: string
        passwordConfirm?: string
    }>({})
    const [serverError, setServerError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setServerError(null)

        const parsed = RegisterSchema.safeParse({ email, password, passwordConfirm })
        if (!parsed.success) {
            const nextErrors: {
                email?: string
                password?: string
                passwordConfirm?: string
            } = {}
            parsed.error.issues.forEach((issue) => {
                const field = issue.path[0]
                if (field === 'email' || field === 'password' || field === 'passwordConfirm') {
                    nextErrors[field] = issue.message
                }
            })
            setErrors(nextErrors)
            return
        }

        setErrors({})
        setIsLoading(true)
        try {
            await register(parsed.data.email, parsed.data.password)
            dispatch(setToast({ message: 'Аккаунт успешно создан', type: 'success' }))
            navigate('/editor', { replace: true })
        } catch (err) {
            setServerError(err instanceof Error ? err.message : 'Ошибка регистрации')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className={styles.container}>
            <form className={styles.card} onSubmit={handleSubmit} noValidate>
                <h1 className={styles.title}>Регистрация</h1>

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="reg-email">Email</label>
                    <input
                        id="reg-email"
                        type="email"
                        className={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="user@example.com"
                    />
                    {errors.email && <span className={styles.error}>{errors.email}</span>}
                </div>

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="reg-password">Пароль</label>
                    <input
                        id="reg-password"
                        type="password"
                        className={styles.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {errors.password && <span className={styles.error}>{errors.password}</span>}
                </div>

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="reg-confirm">Подтверждение пароля</label>
                    <input
                        id="reg-confirm"
                        type="password"
                        className={styles.input}
                        value={passwordConfirm}
                        onChange={(e) => setPasswordConfirm(e.target.value)}
                    />
                    {errors.passwordConfirm && (
                        <span className={styles.error}>{errors.passwordConfirm}</span>
                    )}
                </div>

                {serverError && <div className={styles.error}>{serverError}</div>}

                <button type="submit" className={styles.submitBtn} disabled={isLoading}>
                    {isLoading ? 'Создание аккаунта...' : 'Зарегистрироваться'}
                </button>

                <div className={styles.footer}>
                    Уже есть аккаунт? <Link to="/login">Войти</Link>
                </div>
            </form>
        </div>
    )
}

export { RegisterPage }