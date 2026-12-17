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
import { generateId } from '../../model/functions/presentation.js'
import { getPresentation as fetchPresentationFromApi } from '../../services/presentation.js'
import { logout } from '../../services/auth.js'
import { useAutoSave } from '../../hooks/useAutoSave.js'
import { Toolbar } from '../../components/toolbar/Toolbar.js'
import { SlideList } from '../../components/slideList/SlideList.js'
import { Workspace } from '../../components/workspace/Workspace.js'
import { PreviewOverlay } from '../../components/previewOverlay/PreviewOverlay.js'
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
            } catch {
                if (!cancelled) {
                    navigate('/', { replace: true })
                }
            }
        }

        void loadPresentation()

        return () => {
            cancelled = true
        }
    }, [id, dispatch, navigate])

    const handleCreated = useCallback(
        (newId: string) => {
            justCreatedIdRef.current = newId
            dispatch(setPresentationId(newId))
            navigate(`/editor/${newId}`, { replace: true })
        },
        [dispatch, navigate],
    )

    const { status: saveStatus, isDirty, triggerSave } = useAutoSave({
        presentation,
        enabled: !loading,
        onCreated: handleCreated,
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
        navigate('/login', { replace: true })
    }

    if (loading || !presentation) {
        return <div style={{ padding: 24 }}>Загрузка...</div>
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

            <div className={styles.mainArea}>
                <SlideList slides={presentation.slides} activeSlideId={activeSlideId} />
                <Workspace slides={presentation.slides} activeSlideId={activeSlideId} />
            </div>
        </div>
    )
}

export { EditorPage }