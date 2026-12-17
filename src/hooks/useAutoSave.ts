import { useCallback, useEffect, useRef, useState } from 'react'
import { savePresentation } from '../services/presentation.js'
import type { Presentation } from '../schemas/presentation.js'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

type UseAutoSaveOptions = {
    presentation: Presentation | null
    enabled: boolean
    onCreated?: (newId: string) => void
}

const AUTOSAVE_DELAY_MS = 2000

function useAutoSave({ presentation, enabled, onCreated }: UseAutoSaveOptions) {
    const [status, setStatus] = useState<SaveStatus>('idle')
    const [isDirty, setIsDirty] = useState(false)

    const timerRef = useRef<number | null>(null)
    const lastSavedRef = useRef<string>('')
    const initializedRef = useRef(false)
    const initializedIdRef = useRef<string | null>(null)

    const performSave = useCallback(
        async (target: Presentation) => {
            setStatus('saving')
            try {
                const saved = await savePresentation(target)

                if (!target.id && saved.id) {
                    initializedIdRef.current = saved.id
                    lastSavedRef.current = JSON.stringify({ ...target, id: saved.id })
                    onCreated?.(saved.id)
                } else {
                    lastSavedRef.current = JSON.stringify(target)
                }

                setIsDirty(false)
                setStatus('saved')
            } catch {
                setStatus('error')
            }
        },
        [onCreated],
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
            setIsDirty(false)
            setStatus(presentation.id ? 'saved' : 'idle')
            return
        }

        if (currentJson === lastSavedRef.current) return

        setIsDirty(true)
        setStatus('idle')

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
    }, [presentation, enabled, performSave])

    const triggerSave = useCallback(() => {
        if (!presentation) return
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current)
        }
        void performSave(presentation)
    }, [presentation, performSave])

    return { status, isDirty, triggerSave }
}

export { useAutoSave }