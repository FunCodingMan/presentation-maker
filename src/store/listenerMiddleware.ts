import { createListenerMiddleware } from '@reduxjs/toolkit';
import type { RootState } from './index.js';
import { clearHistory, pushHistory } from './slices/historySlice.js';
import {
  restorePresentation,
  setPresentation,
  setPresentationId
} from './slices/presentationSlice.js';

const historyListener = createListenerMiddleware<RootState>();

historyListener.startListening({
  actionCreator: setPresentation,
  effect: (_action, listenerApi) => {
    listenerApi.dispatch(clearHistory());
  },
});

historyListener.startListening({
  predicate: (action, currentState, originalState) => {
    if (action.type === setPresentation.type) return false;
    if (action.type === restorePresentation.type) return false;
    if (action.type === setPresentationId.type) return false;

    return (
      originalState.presentation.presentation !== null &&
      originalState.presentation.presentation !==
        currentState.presentation.presentation
    );
  },
  effect: (_action, listenerApi) => {
    const previousPresentation =
      listenerApi.getOriginalState().presentation.presentation;

    if (previousPresentation) {
      listenerApi.dispatch(pushHistory(previousPresentation));
    }
  },
});

export { historyListener };
