import { useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logout } from '../../../services/auth.js'
import { generateId } from '../../../model/functions/presentation.js'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.js'
import {
    getIsCreating,
    getListError,
    getListLoading,
    getPresentationsList,
} from '../../../store/slices/selectors.js'
import {
    createNewPresentation,
    deletePresentationFromServer,
    fetchPresentationsList,
} from '../../../store/slices/serverSlice.js'
import { clearHistory } from '../../../store/slices/historySlice.js'
import { setToast } from '../../../store/slices/uiSlice.js'
import { clearServerState } from '../../../store/slices/serverSlice.js'
import type { Presentation } from '../../../schemas/presentation.js'

function usePresentationsPage() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const presentations = useAppSelector(getPresentationsList)
    const loading = useAppSelector(getListLoading)
    const error = useAppSelector(getListError)
    const isCreating = useAppSelector(getIsCreating)

    const loadPresentations = useCallback(async () => {
        try {
            await dispatch(fetchPresentationsList()).unwrap()
            dispatch(clearHistory())
        } catch (err) {
            const message = typeof err === 'string' ? err : 'Ошибка загрузки списка'
            dispatch(setToast({ message, type: 'error' }))
        }
    }, [dispatch])

    useEffect(() => {
        void loadPresentations()
    }, [loadPresentations])

    const handleCreate = useCallback(async () => {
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
    }, [dispatch, navigate])

    const handleImport = useCallback(
        async (imported: Presentation) => {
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
                    typeof err === 'string'
                        ? err
                        : 'Не удалось сохранить импортированную презентацию'
                dispatch(setToast({ message, type: 'error' }))
            }
        },
        [dispatch, navigate],
    )

    const handleDelete = useCallback(
        async (id: string) => {
            if (!window.confirm('Удалить эту презентацию?')) return

            try {
                await dispatch(deletePresentationFromServer(id)).unwrap()
                dispatch(clearHistory())
                dispatch(setToast({ message: 'Презентация удалена', type: 'info' }))
            } catch (err) {
                const message = typeof err === 'string' ? err : 'Не удалось удалить презентацию'
                dispatch(setToast({ message, type: 'error' }))
            }
        },
        [dispatch],
    )

    const handleLogout = useCallback(() => {
        logout()
        dispatch(clearServerState())
        dispatch(clearHistory())
        dispatch(setToast({ message: 'Вы вышли из аккаунта', type: 'info' }))
        navigate('/login', { replace: true })
    }, [dispatch, navigate])

    return {
        presentations,
        loading,
        error,
        isCreating,
        loadPresentations,
        handleCreate,
        handleImport,
        handleDelete,
        handleLogout,
    }
}

export { usePresentationsPage }