import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import type { RootState } from './index.js';
import { pushHistory } from './slices/historySlice.js';
import {
  addFigureObject,
  addImageObject,
  addSlide,
  addTextObject,
  bringToFront,
  clearSlideBackground,
  duplicateSlide,
  moveObjects,
  moveSlide,
  removeObjects,
  removeSlides,
  resizeObjects,
  sendToBack,
  setSlideBackgroundColor,
  setSlideBackgroundGradient,
  setSlideBackgroundImage,
  updateFigureObjectStyle,
  updateImageObjectStyle,
  updatePresentationName,
  updateTextContent,
  updateTextObjectStyle,
} from './slices/presentationSlice.js';

const historyListener = createListenerMiddleware<RootState>();

historyListener.startListening({
  matcher: isAnyOf(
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
  ),
  effect: (_action, listenerApi) => {
    const stateBefore = listenerApi.getOriginalState();
    const stateAfter = listenerApi.getState();
    const previousPresentation = stateBefore.presentation.presentation;

    if (
      previousPresentation &&
      previousPresentation !== stateAfter.presentation.presentation
    ) {
      listenerApi.dispatch(pushHistory(previousPresentation));
    }
  },
});

export { historyListener };
