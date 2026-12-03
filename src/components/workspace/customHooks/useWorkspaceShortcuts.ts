import { useEffect } from 'react'
import { useAppDispatch } from '../../../store/hooks.js'
import {
    bringToFront,
    removeObjects,
    sendToBack,
} from '../../../store/slices/presentationSlice.js'

type UseWorkspaceShortcutsProps = {
    selectedObjectIds: string[]
    activeSlideId: string | null
    onDelete: () => void
}

export function useWorkspaceShortcuts({ selectedObjectIds, activeSlideId, onDelete }: UseWorkspaceShortcutsProps) {
    const dispatch = useAppDispatch()

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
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

            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObjectIds.length > 0 && activeSlideId) {
                dispatch(removeObjects({
                    slideId: activeSlideId,
                    objectIds: selectedObjectIds,
                }))
                onDelete()
            }

            if ((e.key === ']' || e.key === 'ArrowUp') && e.ctrlKey && selectedObjectIds.length > 0 && activeSlideId) {
                e.preventDefault()
                dispatch(bringToFront({
                    slideId: activeSlideId,
                    objectId: selectedObjectIds[0],
                }))
            }

            if ((e.key === '[' || e.key === 'ArrowDown') && e.ctrlKey && selectedObjectIds.length > 0 && activeSlideId) {
                e.preventDefault()
                dispatch(sendToBack({
                    slideId: activeSlideId,
                    objectId: selectedObjectIds[0],
                }))
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [selectedObjectIds, activeSlideId, onDelete, dispatch])
}
