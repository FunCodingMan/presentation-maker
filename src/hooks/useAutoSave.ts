import { useCallback, useEffect, useRef } from 'react'
import type { Presentation } from '../schemas/presentation.js'
import { useAppDispatch, useAppSelector } from '../store/hooks.js'
import { getIsDirty, getSaveError, getSaveStatus } from '../store/slices/selectors.js'
import {
    markDirty,
    savePresentationToServer,
    syncSavedState,
    type SaveStatus,
} from '../store/slices/serverSlice.js'

export type { SaveStatus }

type UseAutoSaveOptions = {
    presentation: Presentation | null
    enabled: boolean
    onCreated?: (newId: string) => void
    onError?: (message: string) => void
}

const AUTOSAVE_DELAY_MS = 2000

function useAutoSave({ presentation, enabled, onCreated, onError }: UseAutoSaveOptions) {
    const dispatch = useAppDispatch()
    const status = useAppSelector(getSaveStatus)
    const isDirty = useAppSelector(getIsDirty)
    const error = useAppSelector(getSaveError)

    const timerRef = useRef<number | null>(null)
    const lastSavedRef = useRef<string>('')
    const initializedRef = useRef(false)
    const initializedIdRef = useRef<string | null>(null)

    const flushSave = useCallback(async (): Promise<boolean> => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current)
            timerRef.current = null
        }

        if (!presentation || !isDirty) return true

        try {
            await dispatch(savePresentationToServer(presentation)).unwrap()
            return true
        } catch (err) {
            const message = typeof err === 'string' ? err : 'Ошибка сохранения'
            onError?.(message)
            return false
        }
    }, [presentation, isDirty, dispatch, onError])

    const performSave = useCallback(
        async (target: Presentation) => {
            try {
                const saved = await dispatch(savePresentationToServer(target)).unwrap()

                if (!target.id && saved.id) {
                    initializedIdRef.current = saved.id
                    lastSavedRef.current = JSON.stringify({ ...target, id: saved.id })
                    onCreated?.(saved.id)
                } else {
                    lastSavedRef.current = JSON.stringify(target)
                }
            } catch (err) {
                const message = typeof err === 'string' ? err : 'Ошибка сохранения'
                onError?.(message)
            }
        },
        [dispatch, onCreated, onError],
    )

    useEffect(() => {
        if (!enabled || !presentation) {
            initializedRef.current = false
            initializedIdRef.current = null
            return
        }

        const currentJson = JSON.stringify(presentation)

        if (!initializedRef.current || initializedIdRef.current !== presentation.id) {
            initializedRef.current = true
            initializedIdRef.current = presentation.id
            lastSavedRef.current = currentJson
            dispatch(syncSavedState(presentation.id ? 'saved' : 'idle'))
            return
        }

        if (currentJson === lastSavedRef.current) return

        dispatch(markDirty())

        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current)
        }

        timerRef.current = window.setTimeout(() => {
            void performSave(presentation)
        }, AUTOSAVE_DELAY_MS)

        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current)
            }
        }
    }, [presentation, enabled, dispatch, performSave])

    const triggerSave = useCallback(() => {
        if (!presentation) return
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current)
        }
        void performSave(presentation)
    }, [presentation, performSave])

    return { status, isDirty, error, triggerSave, flushSave }
}

export { useAutoSave }