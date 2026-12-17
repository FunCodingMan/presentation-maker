import { useCallback, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../../services/auth.js'
import { generateId } from '../../model/functions/presentation.js'
import { useAppDispatch, useAppSelector } from '../../store/hooks.js'
import {
    getIsCreating,
    getListError,
    getListLoading,
    getPresentationsList,
} from '../../store/slices/selectors.js'
import {
    createNewPresentation,
    deletePresentationFromServer,
    fetchPresentationsList,
} from '../../store/slices/serverSlice.js'
import { clearHistory } from '../../store/slices/historySlice.js'
import { setToast } from '../../store/slices/uiSlice.js'
import type { Presentation } from '../../schemas/presentation.js'
import { Button } from '../../components/common/button/Button.js'
import { Spinner } from '../../components/common/spinner/Spinner.js'
import { ImportButton } from '../../components/importButton/ImportButton.js'
import styles from './PresentationsPage.module.css'

function PresentationsPage() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const presentations = useAppSelector(getPresentationsList)
    const loading = useAppSelector(getListLoading)
    const error = useAppSelector(getListError)
    const isCreating = useAppSelector(getIsCreating)

    const loadPresentations = useCallback(async () => {
        try {
            await dispatch(fetchPresentationsList()).unwrap()
        } catch (err) {
            const message = typeof err === 'string' ? err : 'Ошибка загрузки списка'
            dispatch(setToast({ message, type: 'error' }))
        }
    }, [dispatch])

    useEffect(() => {
        void loadPresentations()
    }, [loadPresentations])

    const handleCreate = async () => {
        try {
            const created = await dispatch(
                createNewPresentation({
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
                }),
            ).unwrap()
            dispatch(setToast({ message: 'Презентация создана', type: 'success' }))
            navigate(`/editor/${created.id}`)
        } catch (err) {
            const message = typeof err === 'string' ? err : 'Не удалось создать презентацию'
            dispatch(setToast({ message, type: 'error' }))
        }
    }

    const handleImport = async (imported: Presentation) => {
        try {
            const created = await dispatch(
                createNewPresentation({
                    ...imported,
                    id: '',
                }),
            ).unwrap()
            dispatch(clearHistory())
            dispatch(setToast({ message: `Импортировано: ${created.name}`, type: 'success' }))
            navigate(`/editor/${created.id}`)
        } catch (err) {
            const message =
                typeof err === 'string' ? err : 'Не удалось сохранить импортированную презентацию'
            dispatch(setToast({ message, type: 'error' }))
        }
    }

    const handleDelete = async (id: string) => {
        try {
            await dispatch(deletePresentationFromServer(id)).unwrap()
            dispatch(setToast({ message: 'Презентация удалена', type: 'info' }))
        } catch (err) {
            const message = typeof err === 'string' ? err : 'Не удалось удалить презентацию'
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