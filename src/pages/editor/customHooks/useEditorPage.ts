import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.js'
import {
    getActiveSlideId,
    getCurrentError,
    getCurrentLoading,
    getIsPreviewMode,
    getPresentation,
} from '../../../store/slices/selectors.js'
import {
    goToNextSlide,
    goToPrevSlide,
    setPresentation,
    setPresentationId,
    setPreviewMode,
} from '../../../store/slices/presentationSlice.js'
import {
    clearServerState,
    fetchPresentationById,
    resetEditorServerState,
} from '../../../store/slices/serverSlice.js'
import { setToast } from '../../../store/slices/uiSlice.js'
import { generateId } from '../../../model/functions/presentation.js'
import { logout } from '../../../services/auth.js'
import { useAutoSave } from '../../../hooks/useAutoSave.js'
import { useHistoryUI } from '../../../components/app/customHooks/useHistoryUI.js'
import { useHistoryShortcuts } from '../../../components/app/customHooks/useHistoryShortcuts.js'
import { clearHistory } from '../../../store/slices/historySlice.js'

function useEditorPage() {
    const { id } = useParams<{ id?: string }>()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const presentation = useAppSelector(getPresentation)
    const activeSlideId = useAppSelector(getActiveSlideId)
    const isPreviewMode = useAppSelector(getIsPreviewMode)
    const loading = useAppSelector(getCurrentLoading)
    const loadError = useAppSelector(getCurrentError)

    const justCreatedIdRef = useRef<string | null>(null)

    const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI()
    useHistoryShortcuts()

    const loadById = useCallback(async (presentationId: string) => {
        try {
            await dispatch(fetchPresentationById(presentationId)).unwrap()
        } catch (err) {
            const message = typeof err === 'string' ? err : 'Не удалось загрузить презентацию'
            dispatch(setToast({ message, type: 'error' }))
        }
    }, [])

    useEffect(() => {
        if (id && justCreatedIdRef.current === id) {
            return
        }
        justCreatedIdRef.current = null

        if (!id) {
            dispatch(resetEditorServerState())
            dispatch(
                setPresentation({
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
            )
            return
        }

        loadById(id)
    }, [id, loadById])

    const handleCreated = useCallback(
        (newId: string) => {
            justCreatedIdRef.current = newId
            dispatch(setPresentationId(newId))
            navigate(`/editor/${newId}`, { replace: true })
        }, [navigate])

    const handleSaveError = useCallback(
        (message: string) => {
            dispatch(setToast({ message: `Ошибка сохранения: ${message}`, type: 'error' }))
        }, [])

    const isExpectedLoaded = !id || presentation?.id === id

    const presentationToSave = useMemo(
        () =>
            presentation
                ? { ...presentation, activeSlideId: activeSlideId ?? undefined }
                : null,
        [presentation, activeSlideId],
    )

    const { status: saveStatus, isDirty, error: saveError, triggerSave, flushSave } = useAutoSave({
        presentation: presentationToSave,
        enabled: !loading && !loadError && isExpectedLoaded,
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

    const handleClosePreview = useCallback(() => {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch((err) => console.error(err))
        }
        dispatch(setPreviewMode(false))
    }, [])

    const handleNextSlide = useCallback(() => {
        dispatch(goToNextSlide())
    }, [])

    const handlePrevSlide = useCallback(() => {
        dispatch(goToPrevSlide())
    }, [])

    const handleBack = useCallback(async () => {
        if (presentation && isDirty && !loadError && isExpectedLoaded) {
            const saved = await flushSave()
            if (!saved && !window.confirm('Не удалось сохранить изменения. Выйти без сохранения?')) {
                return
            }
        }
        navigate('/')
    }, [presentation, isDirty, loadError, isExpectedLoaded, flushSave, navigate])

    const handleLogout = useCallback(() => {
        logout()
        dispatch(clearServerState())
        dispatch(clearHistory())
        dispatch(setToast({ message: 'Вы вышли из аккаунта', type: 'info' }))
        navigate('/login', { replace: true })
    }, [navigate])

    const handleRetryLoad = useCallback(() => {
        if (id) {
            loadById(id)
        }
    }, [id, loadById])

    return {
        presentation,
        activeSlideId,
        isPreviewMode,
        isLoading: loading || (!loadError && !isExpectedLoaded),
        loadError,
        canRetryLoad: Boolean(id),
        canUndo,
        canRedo,
        onUndo,
        onRedo,
        saveStatus,
        saveError,
        triggerSave,
        handleClosePreview,
        handleNextSlide,
        handlePrevSlide,
        handleBack,
        handleLogout,
        handleRetryLoad,
    }
}

export { useEditorPage }