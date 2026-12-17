import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store/hooks.js'
import {
    getActiveSlideId,
    getIsPreviewMode,
    getPresentation,
} from '../../store/slices/selectors.js'
import {
    goToNextSlide,
    goToPrevSlide,
    setPresentation,
    setPresentationId,
    setPreviewMode,
} from '../../store/slices/presentationSlice.js'
import { setToast } from '../../store/slices/uiSlice.js'
import { generateId } from '../../model/functions/presentation.js'
import { getPresentation as fetchPresentationFromApi } from '../../services/presentation.js'
import { logout } from '../../services/auth.js'
import { useAutoSave } from '../../hooks/useAutoSave.js'
import { Toolbar } from '../../components/toolbar/Toolbar.js'
import { SlideList } from '../../components/slideList/SlideList.js'
import { Workspace } from '../../components/workspace/Workspace.js'
import { PreviewOverlay } from '../../components/previewOverlay/PreviewOverlay.js'
import { Spinner } from '../../components/common/spinner/Spinner.js'
import { Button } from '../../components/common/button/Button.js'
import { useHistoryUI } from '../../components/app/customHooks/useHistoryUI.js'
import { useHistoryShortcuts } from '../../components/app/customHooks/useHistoryShortcuts.js'
import styles from '../../components/app/App.module.css'

function EditorPage() {
    const { id } = useParams<{ id?: string }>()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const presentation = useAppSelector(getPresentation)
    const activeSlideId = useAppSelector(getActiveSlideId)
    const isPreviewMode = useAppSelector(getIsPreviewMode)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [reloadAttempt, setReloadAttempt] = useState(0)
    const justCreatedIdRef = useRef<string | null>(null)

    const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI()
    useHistoryShortcuts()

    useEffect(() => {
        if (id && justCreatedIdRef.current === id) {
            return
        }
        justCreatedIdRef.current = null

        let cancelled = false

        const loadPresentation = async () => {
            setLoadError(null)

            if (!id) {
                dispatch(setPresentation({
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
                }))
                if (!cancelled) setLoading(false)
                return
            }

            setLoading(true)
            try {
                const loaded = await fetchPresentationFromApi(id)
                if (!cancelled) {
                    dispatch(setPresentation(loaded))
                    setLoading(false)
                }
            } catch (err) {
                if (!cancelled) {
                    const message = err instanceof Error ? err.message : 'Не удалось загрузить презентацию'
                    setLoadError(message)
                    setLoading(false)
                    dispatch(setToast({ message, type: 'error' }))
                }
            }
        }

        void loadPresentation()

        return () => {
            cancelled = true
        }
    }, [id, reloadAttempt, dispatch])

    const handleCreated = useCallback(
        (newId: string) => {
            justCreatedIdRef.current = newId
            dispatch(setPresentationId(newId))
            navigate(`/editor/${newId}`, { replace: true })
        },
        [dispatch, navigate],
    )

    const handleSaveError = useCallback(
        (message: string) => {
            dispatch(setToast({ message: `Ошибка сохранения: ${message}`, type: 'error' }))
        },
        [dispatch],
    )

    const { status: saveStatus, isDirty, error: saveError, triggerSave } = useAutoSave({
        presentation,
        enabled: !loading && !loadError,
        onCreated: handleCreated,
        onError: handleSaveError,
    })

    useEffect(() => {
        if (!isDirty) return

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault()
        }

        window.addEventListener('beforeunload', handleBeforeUnload)
        return () => window.removeEventListener('beforeunload', handleBeforeUnload)
    }, [isDirty])

    const handleClosePreview = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch((err) => console.error(err))
        }
        dispatch(setPreviewMode(false))
    }

    const handleLogout = () => {
        logout()
        dispatch(setToast({ message: 'Вы вышли из аккаунта', type: 'info' }))
        navigate('/login', { replace: true })
    }

    if (loading) {
        return <Spinner label="Загрузка презентации..." />
    }

    if (loadError || !presentation) {
        return (
            <div style={{ padding: 32, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
                <p style={{ color: '#c62828', margin: 0 }}>{loadError || 'Презентация не найдена'}</p>
                <div style={{ display: 'flex', gap: 10 }}>
                    <Button text="Повторить" onClick={() => setReloadAttempt((n) => n + 1)} />
                    <Button text="К списку презентаций" onClick={() => navigate('/')} />
                </div>
            </div>
        )
    }

    if (isPreviewMode) {
        return (
            <PreviewOverlay
                slides={presentation.slides}
                activeSlideId={activeSlideId}
                onClose={handleClosePreview}
                onNextSlide={() => dispatch(goToNextSlide())}
                onPrevSlide={() => dispatch(goToPrevSlide())}
            />
        )
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar
                presentation={presentation}
                activeSlideId={activeSlideId}
                canUndo={canUndo}
                canRedo={canRedo}
                onUndo={onUndo}
                onRedo={onRedo}
                saveStatus={saveStatus}
                onSave={triggerSave}
                onBack={() => navigate('/')}
                onLogout={handleLogout}
            />

            {saveStatus === 'error' && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 12,
                        padding: '8px 16px',
                        backgroundColor: '#ffebee',
                        color: '#b71c1c',
                        fontSize: 14,
                    }}
                >
                    <span>Не удалось сохранить изменения{saveError ? `: ${saveError}` : ''}</span>
                    <Button text="Повторить сохранение" onClick={triggerSave} />
                </div>
            )}

            <div className={styles.mainArea}>
                <SlideList slides={presentation.slides} activeSlideId={activeSlideId} />
                <Workspace slides={presentation.slides} activeSlideId={activeSlideId} />
            </div>
        </div>
    )
}

export { EditorPage }