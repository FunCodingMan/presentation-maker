import { undo, redo, getCanUndo, getCanRedo } from '../../../editor.js'

function useHistoryUI() {
    return {
        canUndo: getCanUndo(),
        canRedo: getCanRedo(),
        onUndo: undo,
        onRedo: redo,
    }
}

export { useHistoryUI }