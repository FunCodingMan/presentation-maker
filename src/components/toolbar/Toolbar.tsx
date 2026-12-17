import type { Presentation } from '../../model/types/presentation.js'
import { generateId } from '../../model/functions/presentation.js'
import { useAppDispatch } from '../../store/hooks.js'
import {
    addFigureObject,
    addSlide,
    addTextObject,
    duplicateSlide,
    moveSlide,
    removeSlides,
    setActiveSlide,
    setPreviewMode,
    updatePresentationName,
} from '../../store/slices/presentationSlice.js'
import { Button } from '../common/button/Button.js'
import { TextInput } from '../common/textInput/TextInput.js'
import styles from './Toolbar.module.css'
import { ShapePicker } from '../common/shapePicker/ShapePicker.js'
import { useImageUpload } from './customHooks/useImageUpload.js'
import { usePdfExport } from './customHooks/usePdfExport.js'
import type { SaveStatus } from '../../hooks/useAutoSave.js'
import { ExportButton } from '../exportButton/ExportButton.js'
import { ImportButton } from '../importButton/ImportButton.js'

const SAVE_STATUS_MESSAGES: Record<SaveStatus, string> = {
    idle: 'Не сохранено',
    saving: 'Сохранение...',
    saved: 'Сохранено',
    error: 'Ошибка (повторить)',
}

type ToolbarProps = {
    presentation: Presentation
    activeSlideId: string | null
    canUndo: boolean
    canRedo: boolean
    onUndo: () => void
    onRedo: () => void
    saveStatus?: SaveStatus
    onSave?: () => void
    onBack?: () => void
    onLogout?: () => void
}

function Toolbar({
    presentation,
    activeSlideId,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
    saveStatus,
    onSave,
    onBack,
    onLogout
}: ToolbarProps) {
    const dispatch = useAppDispatch()
    const activeSlide = presentation.slides.find(s => s.id === activeSlideId) || presentation.slides[0]
    const activeSlideIndex = activeSlide
        ? presentation.slides.findIndex(s => s.id === activeSlide.id)
        : -1

    const { fileInputRef, handleFileChange, chooseFile, isUploading } = useImageUpload({
        activeSlideId: activeSlide?.id ?? null,
    })

    const { exportToPdf, isExporting } = usePdfExport()

    const onNameChange = (newName: string) => {
        dispatch(updatePresentationName(newName))
    }

    const onAddSlide = () => {
        dispatch(addSlide({
            id: generateId(),
            slideName: `Слайд ${presentation.slides.length + 1}`,
        }))
    }

    const onStartPreview = () => {
        dispatch(setPreviewMode(true))
        document.documentElement.requestFullscreen().catch(e => console.log(e))
    }

    const onRemoveSlide = () => {
        if (!activeSlide || presentation.slides.length <= 1) return
        dispatch(removeSlides({ slideIds: [activeSlide.id] }))
    }

    const onMoveSlide = (delta: number) => {
        if (!activeSlide || activeSlideIndex === -1) return

        const newIndex = activeSlideIndex + delta
        if (newIndex < 0 || newIndex >= presentation.slides.length) return

        dispatch(moveSlide({ slideId: activeSlide.id, newIndex }))
    }

    const onDuplicateSlide = () => {
        if (!activeSlide) return

        const newSlideId = generateId()
        dispatch(duplicateSlide({ slideId: activeSlide.id, newSlideId }))
        dispatch(setActiveSlide(newSlideId))
    }

    const onAddText = () => {
        if (!activeSlide) return

        dispatch(addTextObject({
            slideId: activeSlide.id,
            args: {
                id: generateId(),
                spans: [{ text: '', style: { fontFamily: 'Arial', fontSize: 24, fontColor: '#000000', fontStyle: [] } }],
                position: { x: 50, y: 50 },
                size: { width: 300, height: 50 },
                textLayout: 'left',
            },
        }))
    }

    const onAddFigure = (shapeType: 'rectangle' | 'circle' | 'triangle') => {
        if (!activeSlide) return

        dispatch(addFigureObject({
            slideId: activeSlide.id,
            args: {
                id: generateId(),
                position: { x: 100, y: 100 },
                size: { width: 100, height: 100 },
                figureStyle: {
                    shape: shapeType,
                    fillColor: '#3498db',
                    strokeColor: '#2980b9',
                    strokeWidth: 2,
                },
            },
        }))
    }

    return (
        <div className={styles.toolbar}>
            <div className={styles.leftGroup}>
                {onBack && <Button text="← Слайды" onClick={onBack} />}

                <TextInput
                    value={presentation.name}
                    onChange={onNameChange}
                    className={styles.titleInput}
                    placeHolder="Название презентации"
                />
            </div>

            <div className={styles.centerGroup}>
                <Button
                    text="↩"
                    onClick={onUndo}
                    disabled={!canUndo}
                />
                <Button
                    text="↪"
                    onClick={onRedo}
                    disabled={!canRedo}
                />

                <Button text="+ Слайд" onClick={onAddSlide} />
                <Button
                    text="Удалить слайд"
                    onClick={onRemoveSlide}
                    disabled={presentation.slides.length <= 1}
                />
                <Button
                    text="←"
                    onClick={() => onMoveSlide(-1)}
                    disabled={activeSlideIndex <= 0}
                />
                <Button
                    text="→"
                    onClick={() => onMoveSlide(1)}
                    disabled={activeSlideIndex === -1 || activeSlideIndex >= presentation.slides.length - 1}
                />
                <Button
                    text="Дублировать"
                    onClick={onDuplicateSlide}
                    disabled={!activeSlide}
                />
                <Button text="Текст" onClick={onAddText} disabled={!activeSlide} />
                <Button
                    text={isUploading ? 'Загрузка...' : 'Картинка'}
                    onClick={chooseFile}
                    disabled={!activeSlide || isUploading}
                />

                <ShapePicker onChange={onAddFigure} />
                
                <Button 
                    text={isExporting ? "Экспорт в PDF..." : "Экспорт PDF"} 
                    onClick={() => exportToPdf(presentation)}
                    disabled={isExporting} 
                />
                <ExportButton presentation={presentation} />
                <ImportButton currentPresentationId={presentation.id} />
            </div>

            <div className={styles.rightGroup}>
                {saveStatus && onSave && (
                    <Button
                        text={SAVE_STATUS_MESSAGES[saveStatus]}
                        onClick={onSave}
                        disabled={saveStatus === 'saving'}
                    />
                )}
                <Button text="Слайд-шоу" onClick={onStartPreview} className={styles.primaryButton} />
                {onLogout && <Button text="Выйти" onClick={onLogout} />}
            </div>

            <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileChange}
            />
        </div>
    )
}

export { Toolbar }
