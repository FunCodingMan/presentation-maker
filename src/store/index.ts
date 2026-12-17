import { combineReducers, configureStore } from '@reduxjs/toolkit'
import historyReducer from './slices/historySlice.js'
import presentationReducer from './slices/presentationSlice.js'
import serverReducer from './slices/serverSlice.js'
import uiReducer from './slices/uiSlice.js'
import { historyListener } from './listenerMiddleware.js'

const rootReducer = combineReducers({
  presentation: presentationReducer,
  history: historyReducer,
  ui: uiReducer,
  server: serverReducer,
});

type RootState = ReturnType<typeof rootReducer>;

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(historyListener.middleware),
});

type AppDispatch = typeof store.dispatch;

export type {
  RootState,
  AppDispatch
}

export { store };