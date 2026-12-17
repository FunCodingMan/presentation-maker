import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    createPresentation,
    deletePresentation,
    getPresentations,
} from '../../services/presentation.js'
import { logout } from '../../services/auth.js'
import { generateId } from '../../model/functions/presentation.js'
import { useAppDispatch } from '../../store/hooks.js'
import { setToast } from '../../store/slices/uiSlice.js'
import type { Presentation } from '../../schemas/presentation.js'
import { Spinner } from '../../components/common/spinner/Spinner.js'
import { Button } from '../../components/common/button/Button.js'
import { clearHistory } from '../../store/slices/historySlice.js'
import { ImportButton } from '../../components/importButton/ImportButton.js'
import styles from './PresentationsPage.module.css'

function PresentationsPage() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const [presentations, setPresentations] = useState<Presentation[]>([])
    const [loading, setLoading] = useState(true)
    const [isCreating, setIsCreating] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const loadPresentations = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await getPresentations()
            setPresentations(data)
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Ошибка загрузки списка'
            setError(message)
            dispatch(setToast({ message, type: 'error' }))
        } finally {
            setLoading(false)
        }
    }, [dispatch])

    useEffect(() => {
        void loadPresentations()
    }, [loadPresentations])

    const handleCreate = async () => {
        setIsCreating(true)
        try {
            const created = await createPresentation({
                id: '',
                name: 'Новая презентация',
                slides: [
                    {
                        id: generateId(),
                        name: 'Слайд 1',
                        background: { type: 'color', color: '#ffffff' },
                        objects: [],
                    },
                ],
            })
            dispatch(setToast({ message: 'Презентация создана', type: 'success' }))
            navigate(`/editor/${created.id}`)
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Не удалось создать презентацию'
            dispatch(setToast({ message, type: 'error' }))
        } finally {
            setIsCreating(false)
        }
    }

    const handleImport = async (imported: Presentation) => {
        try {
            const created = await createPresentation({
                ...imported,
                id: '',
            })
            dispatch(clearHistory())
            dispatch(setToast({ message: `Импортировано: ${created.name}`, type: 'success' }))
            navigate(`/editor/${created.id}`)
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Не удалось сохранить импортированную презентацию'
            dispatch(setToast({ message, type: 'error' }))
        }
    }

    const handleDelete = async (id: string) => {
        try {
            await deletePresentation(id)
            setPresentations((prev) => prev.filter((p) => p.id !== id))
            dispatch(setToast({ message: 'Презентация удалена', type: 'info' }))
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Не удалось удалить презентацию'
            dispatch(setToast({ message, type: 'error' }))
        }
    }

    const handleLogout = () => {
        logout()
        dispatch(setToast({ message: 'Вы вышли из аккаунта', type: 'info' }))
        navigate('/login', { replace: true })
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>Мои презентации</h1>
                <div className={styles.headerActions}>
                    <Button
                        text={isCreating ? 'Создание...' : '+ Создать новую'}
                        onClick={handleCreate}
                        disabled={isCreating}
                    />
                    <ImportButton onImported={handleImport} />
                    <Button text="Выйти" onClick={handleLogout} />
                </div>
            </div>

            {error && (
                <div className={styles.errorText} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span>{error}</span>
                    <Button text="Повторить" onClick={loadPresentations} />
                </div>
            )}

            {loading ? (
                <Spinner label="Загрузка презентаций..." />
            ) : presentations.length === 0 && !error ? (
                <div className={styles.stateText}>
                    Презентаций пока нет. Нажмите «+ Создать новую».
                </div>
            ) : (
                <ul className={styles.list}>
                    {presentations.map((p) => (
                        <li key={p.id} className={styles.card}>
                            <Link to={`/editor/${p.id}`} className={styles.titleLink}>
                                {p.name}
                            </Link>
                            <div className={styles.cardActions}>
                                <Link to={`/view/${p.id}`} className={styles.viewLink}>
                                    Просмотр
                                </Link>
                                <Button text="Удалить" onClick={() => handleDelete(p.id)} />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export { PresentationsPage }