import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit';
import type { RootState } from '../index.js';
import {
  redo as redoHistory,
  undo as undoHistory,
} from '../slices/historySlice.js';
import { restorePresentation } from '../slices/presentationSlice.js';

type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, unknown, UnknownAction>;

const undo = (): AppThunk => (dispatch, getState) => {
  const { past } = getState().history;
  const currentPresentation = getState().presentation.presentation;

  if (!currentPresentation || past.length === 0) return;

  const previousPresentation = past[past.length - 1];
  dispatch(undoHistory(currentPresentation));
  dispatch(restorePresentation(previousPresentation));
};

const redo = (): AppThunk => (dispatch, getState) => {
  const { future } = getState().history;
  const currentPresentation = getState().presentation.presentation;

  if (!currentPresentation || future.length === 0) return;

  const nextPresentation = future[0];
  dispatch(redoHistory(currentPresentation));
  dispatch(restorePresentation(nextPresentation));
};

export { undo, redo };
export type { AppThunk };
