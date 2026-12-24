import { createSlice, current, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../model/types/presentation.js';
import type { Slide } from '../../model/types/slide.js';
import type { FigureStyle, Filter, Point, TextStyle } from '../../model/types/objects.js';
import {
  addSlide as addSlideFn,
  removeSlides as removeSlidesFn,
  moveSlide as moveSlideFn,
  duplicateSlide as duplicateSlideFn,
  updatePresentationName as updatePresentationNameFn,
  modifySlide as modifySlideFn,
} from '../../model/functions/presentation.js';
import {
  addTextObject as addTextObjectFn,
  addImageObject as addImageObjectFn,
  addFigureObject as addFigureObjectFn,
  removeObjects as removeObjectsFn,
  moveObjects as moveObjectsFn,
  resizeObjects as resizeObjectsFn,
  updateTextObjectStyle as updateTextObjectStyleFn,
  updateImageObjectStyle as updateImageObjectStyleFn,
  updateFigureObjectStyle as updateFigureObjectStyleFn,
  updateTextContent as updateTextContentFn,
  bringToFront as bringToFrontFn,
  sendToBack as sendToBackFn,
  type TextObjectArgs,
  type ImageObjectArgs,
  type FigureObjectArgs,
  type ObjectSizeUpdate,
} from '../../model/functions/objects.js';
import {
  setSlideBackgroundColor as setSlideBackgroundColorFn,
  setSlideBackgroundImage as setSlideBackgroundImageFn,
  setSlideBackgroundGradient as setSlideBackgroundGradientFn,
  clearSlideBackground as clearSlideBackgroundFn,
} from '../../model/functions/slide.js';

export interface PresentationState {
  presentation: Presentation | null;
  activeSlideId: string | null;
  selectedObjectIds: string[];
  isPreviewMode: boolean;
}

type AddSlidePayload = {
  id: string;
  slideName: string;
  insertIndex?: number;
};

type RemoveSlidesPayload = {
  slideIds: string[];
};

type MoveSlidePayload = {
  slideId: string;
  newIndex: number;
};

type DuplicateSlidePayload = {
  slideId: string;
  newSlideId: string;
};

type SlidePayload = {
  slideId: string;
};

type ObjectPositionUpdate = {
  objectId: string;
  position: Point;
};

type AddTextObjectPayload = {
  slideId: string;
  args: TextObjectArgs;
};

type AddImageObjectPayload = {
  slideId: string;
  args: ImageObjectArgs;
};

type AddFigureObjectPayload = {
  slideId: string;
  args: FigureObjectArgs;
};

type RemoveObjectsPayload = {
  slideId: string;
  objectIds: string[];
};

type MoveObjectsPayload = {
  slideId: string;
  updates: ObjectPositionUpdate[];
};

type ResizeObjectsPayload = {
  slideId: string;
  updates: ObjectSizeUpdate[];
};

type UpdateTextObjectStylePayload = {
  slideId: string;
  objectId: string;
  newTextStyle: TextStyle;
};

type UpdateImageObjectStylePayload = {
  slideId: string;
  objectId: string;
  newFilter: Filter;
};

type UpdateFigureObjectStylePayload = {
  slideId: string;
  objectId: string;
  newFigureStyle: FigureStyle;
};

type UpdateTextContentPayload = {
  slideId: string;
  objectId: string;
  newText: string;
};

type ReorderObjectPayload = {
  slideId: string;
  objectId: string;
};

type BackgroundColorPayload = {
  slideId: string;
  color: string;
};

type BackgroundImagePayload = {
  slideId: string;
  src: string;
};

type BackgroundGradientPayload = {
  slideId: string;
  colors: string[];
  angle?: number;
  gradientType?: 'linear' | 'radial';
};

const initialState: PresentationState = {
  presentation: null,
  activeSlideId: null,
  selectedObjectIds: [],
  isPreviewMode: false,
};

function selectSlide(state: PresentationState, slideId: string | null): void {
  state.activeSlideId = slideId;
  state.selectedObjectIds = [];
}

function applySlideModification(
  state: PresentationState,
  slideId: string,
  operation: (slide: Slide, args: any) => Slide,
  args: any,
): void {
  if (!state.presentation) return;
  if (!state.presentation.slides.some(slide => slide.id === slideId)) return;

  state.presentation = modifySlideFn(state.presentation, {
    slideId,
    operation,
    args,
  });
}

const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    setPresentation: (state, action: PayloadAction<Presentation>) => {
      const loaded = action.payload;
      state.presentation = loaded;

      const hasSavedActiveSlide =
        loaded.activeSlideId !== undefined &&
        loaded.slides.some(slide => slide.id === loaded.activeSlideId);

      state.activeSlideId = hasSavedActiveSlide
        ? loaded.activeSlideId!
        : (loaded.slides[0]?.id ?? null);

      state.selectedObjectIds = [];
      state.isPreviewMode = false;
    },
    restorePresentation: (state, action: PayloadAction<Presentation>) => {
      state.presentation = action.payload;
      state.selectedObjectIds = [];

      const activeSlideExists = state.activeSlideId
        ? action.payload.slides.some(slide => slide.id === state.activeSlideId)
        : false;

      if (!activeSlideExists) {
        state.activeSlideId = action.payload.slides[0]?.id ?? null;
      }
    },
    setActiveSlide: (state, action: PayloadAction<string>) => {
      if (!state.presentation?.slides.some(slide => slide.id === action.payload)) return;
      selectSlide(state, action.payload);
    },
    goToNextSlide: (state) => {
      const slides = state.presentation?.slides;
      if (!slides || slides.length === 0) return;

      const currentIndex = state.activeSlideId
        ? slides.findIndex(slide => slide.id === state.activeSlideId)
        : -1;
      const nextIndex = Math.min(Math.max(currentIndex + 1, 0), slides.length - 1);

      selectSlide(state, slides[nextIndex].id);
    },
    goToPrevSlide: (state) => {
      const slides = state.presentation?.slides;
      if (!slides || slides.length === 0) return;

      const currentIndex = state.activeSlideId
        ? slides.findIndex(slide => slide.id === state.activeSlideId)
        : -1;
      const prevIndex = Math.max(currentIndex - 1, 0);

      selectSlide(state, slides[prevIndex].id);
    },
    setSelectedObjects: (state, action: PayloadAction<string[]>) => {
      state.selectedObjectIds = action.payload;
    },
    toggleSelectObject: (state, action: PayloadAction<string>) => {
      const index = state.selectedObjectIds.indexOf(action.payload);
      if (index === -1) {
        state.selectedObjectIds.push(action.payload);
      } else {
        state.selectedObjectIds.splice(index, 1);
      }
    },
    clearSelection: (state) => {
      state.selectedObjectIds = [];
    },
    setPreviewMode: (state, action: PayloadAction<boolean>) => {
      state.isPreviewMode = action.payload;
    },
    updatePresentationName: (state, action: PayloadAction<string>) => {
      if (!state.presentation || state.presentation.name === action.payload) return;
      state.presentation = updatePresentationNameFn(state.presentation, action.payload);
    },
    addSlide: (state, action: PayloadAction<AddSlidePayload>) => {
      if (!state.presentation) return;

      const updated = addSlideFn(state.presentation, action.payload);
      if (updated === state.presentation) return;

      state.presentation = updated;
      if (!state.activeSlideId) {
        state.activeSlideId = action.payload.id;
      }
    },
    removeSlides: (state, action: PayloadAction<RemoveSlidesPayload>) => {
      if (!state.presentation) return;

      const { slideIds } = action.payload;
      if (slideIds.length === 0) return;
      if (!state.presentation.slides.some(slide => slideIds.includes(slide.id))) return;

      const activeIndex = state.activeSlideId
        ? state.presentation.slides.findIndex(slide => slide.id === state.activeSlideId)
        : -1;
      const activeWasRemoved = Boolean(
        state.activeSlideId && slideIds.includes(state.activeSlideId),
      );

      const updated = removeSlidesFn(state.presentation, slideIds);
      state.presentation = updated;

      if (activeWasRemoved) {
        const nextIndex = Math.min(Math.max(activeIndex, 0), updated.slides.length - 1);
        state.activeSlideId = updated.slides[nextIndex]?.id ?? null;
      } else if (!state.activeSlideId) {
        state.activeSlideId = updated.slides[0]?.id ?? null;
      }

      state.selectedObjectIds = [];
    },
    moveSlide: (state, action: PayloadAction<MoveSlidePayload>) => {
      if (!state.presentation) return;

      const { slideId, newIndex } = action.payload;
      if (newIndex < 0 || newIndex >= state.presentation.slides.length) return;

      const oldIndex = state.presentation.slides.findIndex(slide => slide.id === slideId);
      if (oldIndex === -1 || oldIndex === newIndex) return;

      state.presentation = moveSlideFn(state.presentation, slideId, newIndex);
    },
    duplicateSlide: (state, action: PayloadAction<DuplicateSlidePayload>) => {
      if (!state.presentation) return;
      if (!state.presentation.slides.some(slide => slide.id === action.payload.slideId)) return;

      state.presentation = duplicateSlideFn(
        current(state.presentation),
        action.payload.slideId,
        action.payload.newSlideId,
      );
    },
    addTextObject: (state, action: PayloadAction<AddTextObjectPayload>) => {
      applySlideModification(state, action.payload.slideId, addTextObjectFn, action.payload.args);
    },
    addImageObject: (state, action: PayloadAction<AddImageObjectPayload>) => {
      applySlideModification(state, action.payload.slideId, addImageObjectFn, action.payload.args);
    },
    addFigureObject: (state, action: PayloadAction<AddFigureObjectPayload>) => {
      applySlideModification(state, action.payload.slideId, addFigureObjectFn, action.payload.args);
    },
    removeObjects: (state, action: PayloadAction<RemoveObjectsPayload>) => {
      applySlideModification(state, action.payload.slideId, removeObjectsFn, {
        objectIds: action.payload.objectIds,
      });
    },
    moveObjects: (state, action: PayloadAction<MoveObjectsPayload>) => {
      applySlideModification(state, action.payload.slideId, moveObjectsFn, {
        updates: action.payload.updates,
      });
    },
    resizeObjects: (state, action: PayloadAction<ResizeObjectsPayload>) => {
      applySlideModification(state, action.payload.slideId, resizeObjectsFn, {
        updates: action.payload.updates,
      });
    },
    updateTextObjectStyle: (state, action: PayloadAction<UpdateTextObjectStylePayload>) => {
      applySlideModification(state, action.payload.slideId, updateTextObjectStyleFn, {
        objectId: action.payload.objectId,
        newTextStyle: action.payload.newTextStyle,
      });
    },
    updateImageObjectStyle: (state, action: PayloadAction<UpdateImageObjectStylePayload>) => {
      applySlideModification(state, action.payload.slideId, updateImageObjectStyleFn, {
        objectId: action.payload.objectId,
        newFilter: action.payload.newFilter,
      });
    },
    updateFigureObjectStyle: (state, action: PayloadAction<UpdateFigureObjectStylePayload>) => {
      applySlideModification(state, action.payload.slideId, updateFigureObjectStyleFn, {
        objectId: action.payload.objectId,
        newFigureStyle: action.payload.newFigureStyle,
      });
    },
    updateTextContent: (state, action: PayloadAction<UpdateTextContentPayload>) => {
      applySlideModification(state, action.payload.slideId, updateTextContentFn, {
        objectId: action.payload.objectId,
        newText: action.payload.newText,
      });
    },
    bringToFront: (state, action: PayloadAction<ReorderObjectPayload>) => {
      applySlideModification(state, action.payload.slideId, bringToFrontFn, {
        objectId: action.payload.objectId,
      });
    },
    sendToBack: (state, action: PayloadAction<ReorderObjectPayload>) => {
      applySlideModification(state, action.payload.slideId, sendToBackFn, {
        objectId: action.payload.objectId,
      });
    },
    setSlideBackgroundColor: (state, action: PayloadAction<BackgroundColorPayload>) => {
      applySlideModification(state, action.payload.slideId, setSlideBackgroundColorFn, action.payload.color);
    },
    setSlideBackgroundImage: (state, action: PayloadAction<BackgroundImagePayload>) => {
      applySlideModification(state, action.payload.slideId, setSlideBackgroundImageFn, action.payload.src);
    },
    setSlideBackgroundGradient: (state, action: PayloadAction<BackgroundGradientPayload>) => {
      applySlideModification(state, action.payload.slideId, setSlideBackgroundGradientFn, {
        colors: action.payload.colors,
        angle: action.payload.angle,
        gradientType: action.payload.gradientType,
      });
    },
    clearSlideBackground: (state, action: PayloadAction<SlidePayload>) => {
      applySlideModification(state, action.payload.slideId, clearSlideBackgroundFn, undefined);
    },
    setPresentationId: (state, action: PayloadAction<string>) => {
      if (state.presentation) {
        state.presentation.id = action.payload;
      }
    },
  },
});

export const {
  setPresentation,
  restorePresentation,
  setActiveSlide,
  goToNextSlide,
  goToPrevSlide,
  setSelectedObjects,
  toggleSelectObject,
  clearSelection,
  setPreviewMode,
  updatePresentationName,
  addSlide,
  removeSlides,
  moveSlide,
  duplicateSlide,
  addTextObject,
  addImageObject,
  addFigureObject,
  removeObjects,
  moveObjects,
  resizeObjects,
  updateTextObjectStyle,
  updateImageObjectStyle,
  updateFigureObjectStyle,
  updateTextContent,
  bringToFront,
  sendToBack,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
  setPresentationId
} = presentationSlice.actions;

export default presentationSlice.reducer;
