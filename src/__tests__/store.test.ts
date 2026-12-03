import { beforeEach, describe, expect, it } from 'vitest'
import { store } from '../store/index.js'
import { createTestPresentation } from '../data.js'
import { generateId } from '../model/functions/presentation.js'
import { clearHistory } from '../store/slices/historySlice.js'
import {
    addFigureObject,
    addSlide,
    clearSelection,
    duplicateSlide,
    moveSlide,
    removeSlides,
    setActiveSlide,
    setPreviewMode,
    setPresentation,
    setSelectedObjects,
    setSlideBackgroundColor,
    toggleSelectObject,
    updateTextContent,
} from '../store/slices/presentationSlice.js'
import type { TextObject } from '../model/types/objects.js'
import { getCanRedo, getCanUndo } from '../store/slices/selectors.js'
import { redo, undo } from '../store/thunks/history.js'

function getState() {
    return store.getState()
}

function getPresentation() {
    const presentation = getState().presentation.presentation
    if (!presentation) throw new Error('Presentation is not initialized')
    return presentation
}

describe('redux store', () => {
    beforeEach(() => {
        store.dispatch(clearHistory())
        store.dispatch(setPresentation(createTestPresentation()))
    })

    it('initializes presentation, active slide and empty history', () => {
        const presentation = getPresentation()
        const state = getState()

        expect(presentation.slides).toHaveLength(3)
        expect(state.presentation.activeSlideId).toBe(presentation.slides[0].id)
        expect(state.presentation.selectedObjectIds).toEqual([])
        expect(state.history.past).toHaveLength(0)
        expect(state.history.future).toHaveLength(0)
    })

    it('does not record ui-only actions in history', () => {
        const presentation = getPresentation()
        const secondSlideId = presentation.slides[1].id
        const objectId = presentation.slides[0].objects[0].id

        store.dispatch(setActiveSlide(secondSlideId))
        store.dispatch(setSelectedObjects([objectId]))
        store.dispatch(setPreviewMode(true))

        expect(getState().history.past).toHaveLength(0)
        expect(getState().history.future).toHaveLength(0)
    })

    it('clears history when a new presentation is loaded', () => {
        store.dispatch(addSlide({ id: generateId(), slideName: 'Временный слайд' }))

        expect(getState().history.past).toHaveLength(1)

        store.dispatch(setPresentation(createTestPresentation()))

        expect(getState().history.past).toHaveLength(0)
        expect(getState().history.future).toHaveLength(0)
    })

    it('adds slide, records history and supports undo/redo', () => {
        const initialCount = getPresentation().slides.length

        store.dispatch(addSlide({ id: generateId(), slideName: 'Новый слайд' }))

        expect(getPresentation().slides).toHaveLength(initialCount + 1)
        expect(getState().history.past).toHaveLength(1)
        expect(getCanUndo(getState())).toBe(true)
        expect(getCanRedo(getState())).toBe(false)

        store.dispatch(undo())

        expect(getPresentation().slides).toHaveLength(initialCount)
        expect(getState().history.past).toHaveLength(0)
        expect(getState().history.future).toHaveLength(1)
        expect(getCanRedo(getState())).toBe(true)

        store.dispatch(redo())

        expect(getPresentation().slides).toHaveLength(initialCount + 1)
        expect(getState().history.past).toHaveLength(1)
        expect(getState().history.future).toHaveLength(0)
    })

    it('clears redo stack after a new edit', () => {
        const initialCount = getPresentation().slides.length

        store.dispatch(addSlide({ id: generateId(), slideName: 'Слайд 1' }))
        store.dispatch(undo())
        expect(getState().history.future).toHaveLength(1)

        store.dispatch(addSlide({ id: generateId(), slideName: 'Слайд 2' }))

        expect(getState().history.future).toHaveLength(0)
        expect(getPresentation().slides).toHaveLength(initialCount + 1)
    })

    it('moves and duplicates slides through redux actions', () => {
        const presentation = getPresentation()
        const firstSlideId = presentation.slides[0].id
        const secondSlideId = presentation.slides[1].id

        store.dispatch(moveSlide({ slideId: firstSlideId, newIndex: 1 }))
        expect(getPresentation().slides[1].id).toBe(firstSlideId)

        const duplicateId = generateId()
        store.dispatch(duplicateSlide({ slideId: secondSlideId, newSlideId: duplicateId }))
        expect(getPresentation().slides.some(slide => slide.id === duplicateId)).toBe(true)
    })

    it('removes active slide and switches to the next one', () => {
        const presentation = getPresentation()
        const firstSlide = presentation.slides[0]
        const secondSlide = presentation.slides[1]

        store.dispatch(setActiveSlide(firstSlide.id))
        store.dispatch(removeSlides({ slideIds: [firstSlide.id] }))

        expect(getPresentation().slides.some(slide => slide.id === firstSlide.id)).toBe(false)
        expect(getState().presentation.activeSlideId).toBe(secondSlide.id)
    })

    it('modifies objects and slide background', () => {
        const presentation = getPresentation()
        const slide = presentation.slides[0]
        const textObject = slide.objects.find(obj => obj.type === 'text') as TextObject

        store.dispatch(updateTextContent({
            slideId: slide.id,
            objectId: textObject.id,
            newText: 'Новый текст',
        }))

        const updatedTextObject = getPresentation().slides[0].objects
            .find(obj => obj.id === textObject.id) as TextObject

        expect(updatedTextObject.spans.map(span => span.text).join('')).toBe('Новый текст')

        store.dispatch(setSlideBackgroundColor({
            slideId: slide.id,
            color: '#123456',
        }))

        expect(getPresentation().slides[0].background).toEqual({
            type: 'color',
            color: '#123456',
        })

        store.dispatch(addFigureObject({
            slideId: slide.id,
            args: {
                id: generateId(),
                position: { x: 0, y: 0 },
                size: { width: 10, height: 10 },
                figureStyle: {
                    shape: 'rectangle',
                    fillColor: '#ffffff',
                    strokeColor: '#000000',
                    strokeWidth: 1,
                },
            },
        }))

        expect(getPresentation().slides[0].objects).toHaveLength(slide.objects.length + 1)
    })

    it('manages active slide, selection and preview mode', () => {
        const presentation = getPresentation()
        const firstSlideId = presentation.slides[0].id
        const secondSlideId = presentation.slides[1].id
        const objectId = presentation.slides[0].objects[0].id

        store.dispatch(setActiveSlide(secondSlideId))
        expect(getState().presentation.activeSlideId).toBe(secondSlideId)

        store.dispatch(setSelectedObjects([objectId]))
        expect(getState().presentation.selectedObjectIds).toEqual([objectId])

        store.dispatch(toggleSelectObject('another-object'))
        expect(getState().presentation.selectedObjectIds).toEqual([objectId, 'another-object'])

        store.dispatch(toggleSelectObject(objectId))
        expect(getState().presentation.selectedObjectIds).toEqual(['another-object'])

        store.dispatch(clearSelection())
        expect(getState().presentation.selectedObjectIds).toEqual([])

        store.dispatch(setPreviewMode(true))
        expect(getState().presentation.isPreviewMode).toBe(true)

        store.dispatch(setActiveSlide(firstSlideId))
        expect(getState().presentation.activeSlideId).toBe(firstSlideId)
    })
})
