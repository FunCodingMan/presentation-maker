import type { Slide } from '../../model/types/slide.js'
import styles from './SlideView.module.css'
import { SlideObject } from '../slideObject/SlideObject.js'
import { useObjectDrag } from '../workspace/customHooks/useObjectDrag.js'
import { useObjectResize } from '../workspace/customHooks/useObjectResize.js'
import { resolveMediaUrl } from '../../services/storage.js'

type SlideViewProps = {
    slide: Slide
    readonly?: boolean
    selectedObjectIds?: string[]
    onObjectSelect?: (objectId: string, isShiftPressed: boolean) => void
    id?: string
    previewBackgroundColor?: string | null
    previewFontColor?: string | null
    previewFontSize?: number | null
}

function SlideView({
    slide,
    readonly = false,
    selectedObjectIds = [],
    onObjectSelect,
    id,
    previewBackgroundColor = null,
    previewFontColor = null,
    previewFontSize = null,
}: SlideViewProps) {
    const { handleDragPointerDown, dragOffset } = useObjectDrag({
        selectedObjectIds,
        activeSlideId: slide.id,
        objects: slide.objects,
    })

    const { handleResizePointerDown, resizeOffset } = useObjectResize({
        selectedObjectIds,
        activeSlideId: slide.id,
        objects: slide.objects,
    })

    let backgroundStyles: React.CSSProperties = {}

    if (previewBackgroundColor) {
        backgroundStyles.backgroundColor = previewBackgroundColor
    } else {
        switch (slide.background.type) {
            case 'color':
                backgroundStyles.backgroundColor = slide.background.color
                break
            case 'image':
                backgroundStyles.backgroundImage = `url(${resolveMediaUrl(slide.background.src)})`
                backgroundStyles.backgroundSize = 'cover'
                backgroundStyles.backgroundPosition = 'center'
                break
            case 'gradient':
                const angle = slide.background.angle ?? 90
                const colorsStr = slide.background.colors.join(', ')

                if (slide.background.gradientType === 'radial') {
                    backgroundStyles.background = `radial-gradient(circle, ${colorsStr})`
                } else {
                    backgroundStyles.background = `linear-gradient(${angle}deg, ${colorsStr})`
                }
                break
            case 'none':
            default:
                backgroundStyles.backgroundColor = '#ffffff'
                break
        }
    }

    return (
        <div className={styles.slidePreview} style={backgroundStyles} id={id}>
            {slide.objects.map(obj => {
                const isSelected = selectedObjectIds.includes(obj.id)
                return (
                    <SlideObject
                        key={obj.id}
                        object={obj}
                        slideId={slide.id}
                        readonly={readonly}
                        isSelected={isSelected}
                        onSelect={onObjectSelect}
                        onDragPointerDown={handleDragPointerDown}
                        dragOffset={isSelected ? dragOffset : undefined}
                        onResizePointerDown={handleResizePointerDown}
                        resizeOffset={isSelected ? resizeOffset : undefined}
                        previewFontColor={isSelected ? previewFontColor : undefined}
                        previewFontSize={isSelected ? previewFontSize : undefined}
                    />
                )
            })}
        </div>
    )
}

export { SlideView }