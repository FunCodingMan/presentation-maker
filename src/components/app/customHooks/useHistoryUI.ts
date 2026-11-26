import { useState, useEffect } from 'react'
import {
    undo,
    redo,
    getCanUndo,
    getCanRedo,
    addEditorChangeHandler,
} from '../../../editor.js'

type HistoryUI = {
    canUndo: boolean
    canRedo: boolean
    onUndo: () => void
    onRedo: () => void
}

function useHistoryUI(): HistoryUI {
    const [canUndo, setCanUndo] = useState(getCanUndo)
    const [canRedo, setCanRedo] = useState(getCanRedo)

    useEffect(() => {
        const sync = () => {
            setCanUndo(getCanUndo())
            setCanRedo(getCanRedo())
        }

        sync()
        return addEditorChangeHandler(sync)
    }, [])

    return {
        canUndo,
        canRedo,
        onUndo: undo,
        onRedo: redo,
    }
}

export { useHistoryUI }