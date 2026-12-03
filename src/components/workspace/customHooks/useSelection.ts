import { useAppDispatch, useAppSelector } from '../../../store/hooks.js'
import { getSelectedObjectIds } from '../../../store/slices/selectors.js'
import {
    clearSelection as clearSelectionAction,
    setSelectedObjects,
    toggleSelectObject,
} from '../../../store/slices/presentationSlice.js'

function useSelection() {
    const selectedObjectIds = useAppSelector(getSelectedObjectIds)
    const dispatch = useAppDispatch()

    const handleSelect = (objectId: string, isShiftPressed: boolean) => {
        if (isShiftPressed) {
            dispatch(toggleSelectObject(objectId))
        } else {
            dispatch(setSelectedObjects([objectId]))
        }
    }

    const clearSelection = () => {
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur()
        }
        dispatch(clearSelectionAction())
    }

    return { selectedObjectIds, handleSelect, clearSelection }
}

export {
    useSelection
}
