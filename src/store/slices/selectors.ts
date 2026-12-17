import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index.js';
import type { Slide } from '../../model/types/slide.js';
import type { SlideObject } from '../../model/types/objects.js';

const EMPTY_SLIDES: Slide[] = [];

const getPresentation = (state: RootState) => state.presentation.presentation;

const getSlides = (state: RootState): Slide[] =>
  state.presentation.presentation?.slides ?? EMPTY_SLIDES;

const getActiveSlideId = (state: RootState) => state.presentation.activeSlideId;

const getSelectedObjectIds = (state: RootState) =>
  state.presentation.selectedObjectIds;

const getIsPreviewMode = (state: RootState) =>
  state.presentation.isPreviewMode;

const getActiveSlide = createSelector(
  [getPresentation, getActiveSlideId],
  (presentation, activeSlideId): Slide | null => {
    if (!presentation || !activeSlideId) return null;
    return presentation.slides.find(slide => slide.id === activeSlideId) ?? null;
  },
);

const getSelectedObjects = createSelector(
  [getActiveSlide, getSelectedObjectIds],
  (slide, selectedIds): SlideObject[] => {
    if (!slide) return [];
    return slide.objects.filter(obj => selectedIds.includes(obj.id));
  },
);

const getCanUndo = (state: RootState) => state.history.past.length > 0;

const getCanRedo = (state: RootState) => state.history.future.length > 0;

const getToast = (state: RootState) => state.ui.toast;

export {
  getPresentation,
  getSlides,
  getActiveSlideId,
  getActiveSlide,
  getSelectedObjectIds,
  getSelectedObjects,
  getCanUndo,
  getCanRedo,
  getIsPreviewMode,
  getToast
};
