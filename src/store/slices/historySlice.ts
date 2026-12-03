import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../model/types/presentation.js';

export interface HistoryState {
  past: Presentation[];
  future: Presentation[];
}

const initialState: HistoryState = {
  past: [],
  future: [],
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    pushHistory: (state, action: PayloadAction<Presentation>) => {
      state.past.push(action.payload);
      state.future = [];
    },
    undo: (state, action: PayloadAction<Presentation>) => {
      const previous = state.past.pop();
      if (!previous) return;

      state.future.unshift(action.payload);
    },
    redo: (state, action: PayloadAction<Presentation>) => {
      const next = state.future.shift();
      if (!next) return;

      state.past.push(action.payload);
    },
    clearHistory: (state) => {
      state.past = [];
      state.future = [];
    },
  },
});

export const { pushHistory, undo, redo, clearHistory } = historySlice.actions;
export default historySlice.reducer;
