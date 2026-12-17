import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import {
    createPresentation,
    deletePresentation,
    getPresentation,
    getPresentations,
    savePresentation,
} from '../../services/presentation.js'
import type { Presentation } from '../../schemas/presentation.js'
import { setPresentation } from './presentationSlice.js'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export interface ServerState {
    presentationsList: Presentation[]
    listLoading: boolean
    listError: string | null
    isCreating: boolean
    currentLoading: boolean
    currentError: string | null
    saveStatus: SaveStatus
    saveError: string | null
    isDirty: boolean
    lastSavedAt: string | null
}

const initialState: ServerState = {
    presentationsList: [],
    listLoading: false,
    listError: null,
    isCreating: false,
    currentLoading: false,
    currentError: null,
    saveStatus: 'idle',
    saveError: null,
    isDirty: false,
    lastSavedAt: null,
}

function getErrorText(err: unknown, fallback: string): string {
    return err instanceof Error ? err.message : fallback
}

export const fetchPresentationsList = createAsyncThunk<
    Presentation[],
    void,
    { rejectValue: string }
>('server/fetchPresentationsList', async (_, { rejectWithValue }) => {
    try {
        return await getPresentations()
    } catch (err) {
        return rejectWithValue(getErrorText(err, 'Ошибка загрузки списка презентаций'))
    }
})

export const fetchPresentationById = createAsyncThunk<
    Presentation,
    string,
    { rejectValue: string }
>('server/fetchPresentationById', async (id, { dispatch, rejectWithValue }) => {
    try {
        const loaded = await getPresentation(id)
        dispatch(setPresentation(loaded))
        return loaded
    } catch (err) {
        return rejectWithValue(getErrorText(err, 'Не удалось загрузить презентацию'))
    }
})

export const createNewPresentation = createAsyncThunk<
    Presentation,
    Presentation,
    { rejectValue: string }
>('server/createNewPresentation', async (presentation, { rejectWithValue }) => {
    try {
        return await createPresentation(presentation)
    } catch (err) {
        return rejectWithValue(getErrorText(err, 'Не удалось создать презентацию'))
    }
})

export const savePresentationToServer = createAsyncThunk<
    Presentation,
    Presentation,
    { rejectValue: string }
>('server/savePresentation', async (presentation, { rejectWithValue }) => {
    try {
        return await savePresentation(presentation)
    } catch (err) {
        return rejectWithValue(getErrorText(err, 'Ошибка сохранения презентации'))
    }
})

export const deletePresentationFromServer = createAsyncThunk<
    string,
    string,
    { rejectValue: string }
>('server/deletePresentation', async (id, { rejectWithValue }) => {
    try {
        await deletePresentation(id)
        return id
    } catch (err) {
        return rejectWithValue(getErrorText(err, 'Не удалось удалить презентацию'))
    }
})

const serverSlice = createSlice({
    name: 'server',
    initialState,
    reducers: {
        markDirty: (state) => {
            state.isDirty = true
            state.saveStatus = 'idle'
        },
        syncSavedState: (state, action: PayloadAction<SaveStatus>) => {
            state.isDirty = false
            state.saveStatus = action.payload
            state.saveError = null
        },
        resetEditorServerState: (state) => {
            state.currentLoading = false
            state.currentError = null
            state.saveStatus = 'idle'
            state.saveError = null
            state.isDirty = false
        },
        clearServerState: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPresentationsList.pending, (state) => {
                state.listLoading = true
                state.listError = null
            })
            .addCase(fetchPresentationsList.fulfilled, (state, action) => {
                state.listLoading = false
                state.presentationsList = action.payload
            })
            .addCase(fetchPresentationsList.rejected, (state, action) => {
                state.listLoading = false
                state.listError = action.payload ?? 'Ошибка загрузки списка'
            })
            .addCase(fetchPresentationById.pending, (state) => {
                state.currentLoading = true
                state.currentError = null
            })
            .addCase(fetchPresentationById.fulfilled, (state) => {
                state.currentLoading = false
                state.saveStatus = 'saved'
                state.saveError = null
                state.isDirty = false
            })
            .addCase(fetchPresentationById.rejected, (state, action) => {
                state.currentLoading = false
                state.currentError = action.payload ?? 'Не удалось загрузить презентацию'
            })
            .addCase(createNewPresentation.pending, (state) => {
                state.isCreating = true
            })
            .addCase(createNewPresentation.fulfilled, (state, action) => {
                state.isCreating = false
                state.presentationsList.unshift(action.payload)
            })
            .addCase(createNewPresentation.rejected, (state) => {
                state.isCreating = false
            })

            .addCase(savePresentationToServer.pending, (state) => {
                state.saveStatus = 'saving'
                state.saveError = null
            })
            .addCase(savePresentationToServer.fulfilled, (state, action) => {
                state.saveStatus = 'saved'
                state.isDirty = false
                state.lastSavedAt = new Date().toISOString()

                const index = state.presentationsList.findIndex((p) => p.id === action.payload.id)
                if (index !== -1) {
                    state.presentationsList[index] = action.payload
                }
            })
            .addCase(savePresentationToServer.rejected, (state, action) => {
                state.saveStatus = 'error'
                state.saveError = action.payload ?? 'Ошибка сохранения'
            })
            .addCase(deletePresentationFromServer.fulfilled, (state, action) => {
                state.presentationsList = state.presentationsList.filter(
                    (p) => p.id !== action.payload,
                )
            })
    },
})

export const { markDirty, syncSavedState, resetEditorServerState, clearServerState } = serverSlice.actions
export default serverSlice.reducer