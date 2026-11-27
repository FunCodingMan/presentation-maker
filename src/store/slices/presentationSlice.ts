import type { PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../model/types/presentation';
import type { Slide } from '../../model/types/slide';

export interface PresentationState {
  presentation: Presentation | null;
  activeSlideId: string | null;
  selectedObjectIds: string[];
  canUndo: boolean;
  canRedo: boolean;
  isPreviewMode: boolean;
}

