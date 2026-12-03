import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.js'
import { getIsPreviewMode } from '../../../store/slices/selectors.js'
import { redo, undo } from '../../../store/thunks/history.js'

function useHistoryShortcuts(): void {
    const dispatch = useAppDispatch()
    const isPreviewMode = useAppSelector(getIsPreviewMode)

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (isPreviewMode) return
            const activeElement = document.activeElement
            const isTyping =
                activeElement instanceof HTMLElement &&
                (
                    activeElement.isContentEditable ||
                    activeElement.tagName === 'INPUT' ||
                    activeElement.tagName === 'TEXTAREA' ||
                    activeElement.tagName === 'SELECT'
                )
            if (isTyping) return

            const isMod = e.ctrlKey
            if (!isMod) return

            const key = e.key.toLowerCase()
            if (key === 'z') {
                e.preventDefault()
                dispatch(undo())
            } else if (key === 'y') {
                e.preventDefault()
                dispatch(redo())
            }
        }

        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [dispatch, isPreviewMode])
}

export { useHistoryShortcuts }
