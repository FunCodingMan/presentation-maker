import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    createPresentation,
    deletePresentation,
    getPresentations,
} from '../../services/presentation.js'
import { logout } from '../../services/auth.js'
import { generateId } from '../../model/functions/presentation.js'
import type { Presentation } from '../../schemas/presentation.js'
import { Button } from '../../components/common/button/Button.js'
import styles from './PresentationsPage.module.css'

function PresentationsPage() {
    const navigate = useNavigate()
    const [presentations, setPresentations] = useState<Presentation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false

        getPresentations()
            .then((data) => {
                if (!cancelled) {
                    setPresentations(data)
                    setLoading(false)
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : 'Ошибка загрузки')
                    setLoading(false)
                }
            })

        return () => {
            cancelled = true
        }
    }, [])

    const handleCreate = async () => {
        setError(null)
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
            navigate(`/editor/${created.id}`)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Не удалось создать презентацию')
        }
    }

    const handleDelete = async (id: string) => {
        setError(null)
        try {
            await deletePresentation(id)
            setPresentations((prev) => prev.filter((p) => p.id !== id))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Не удалось удалить презентацию')
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/login', { replace: true })
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>Мои презентации</h1>
                <div className={styles.headerActions}>
                    <Button text="+ Создать новую" onClick={handleCreate} />
                    <Button text="Выйти" onClick={handleLogout} />
                </div>
            </div>

            {error && <div className={styles.errorText}>{error}</div>}

            {loading ? (
                <div className={styles.stateText}>Загрузка...</div>
            ) : presentations.length === 0 ? (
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