import { useAppDispatch, useAppSelector } from '../../../store/hooks.js'
import { getCanRedo, getCanUndo } from '../../../store/slices/selectors.js'
import { redo, undo } from '../../../store/thunks/history.js'

type HistoryUI = {
    canUndo: boolean
    canRedo: boolean
    onUndo: () => void
    onRedo: () => void
}

function useHistoryUI(): HistoryUI {
    const canUndo = useAppSelector(getCanUndo)
    const canRedo = useAppSelector(getCanRedo)
    const dispatch = useAppDispatch()

    return {
        canUndo,
        canRedo,
        onUndo: () => dispatch(undo()),
        onRedo: () => dispatch(redo()),
    }
}

export { useHistoryUI }
