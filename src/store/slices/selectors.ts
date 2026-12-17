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

const getPresentationsList = (state: RootState) => state.server.presentationsList
const getListLoading = (state: RootState) => state.server.listLoading
const getListError = (state: RootState) => state.server.listError
const getIsCreating = (state: RootState) => state.server.isCreating
const getCurrentLoading = (state: RootState) => state.server.currentLoading
const getCurrentError = (state: RootState) => state.server.currentError
const getSaveStatus = (state: RootState) => state.server.saveStatus
const getSaveError = (state: RootState) => state.server.saveError
const getIsDirty = (state: RootState) => state.server.isDirty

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
  getToast,
  getPresentationsList,
  getListLoading,
  getListError,
  getIsCreating,
  getCurrentLoading,
  getCurrentError,
  getSaveStatus,
  getSaveError,
  getIsDirty
};
