import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

type ToastType = 'success' | 'error' | 'info'

type ToastData = {
    id: number
    message: string
    type: ToastType
}

interface UiState {
    toast: ToastData | null
}

const initialState: UiState = {
    toast: null,
}

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setToast: (state, action: PayloadAction<{ message: string; type: ToastType }>) => {
            state.toast = {
                id: Date.now(),
                message: action.payload.message,
                type: action.payload.type,
            }
        },
        clearToast: (state) => {
            state.toast = null
        },
    },
})

export type {
    ToastType,
    ToastData
}
export {
    UiState
}
export const { setToast, clearToast } = uiSlice.actions
export default uiSlice.reducer