import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type {
    Background,
    FigureObject,
    ImageObject,
    Slide,
    SlideObject,
    TextObject,
} from '../../schemas/presentation.js'
import styles from './PresentationThumbnail.module.css'

const SLIDE_WIDTH = 1000
const SLIDE_HEIGHT = 562

type PresentationThumbnailProps = {
    slide?: Slide
}

function getBackgroundStyle(background: Background): CSSProperties {
    switch (background.type) {
        case 'color':
            return { backgroundColor: background.color }
        case 'image':
            return {
                backgroundImage: `url(${background.src})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }
        case 'gradient': {
            const colors = background.colors.join(', ')
            if (background.gradientType === 'radial') {
                return { backgroundImage: `radial-gradient(circle, ${colors})` }
            }
            const angle = background.angle ?? 90
            return { backgroundImage: `linear-gradient(${angle}deg, ${colors})` }
        }
        case 'none':
        default:
            return { backgroundColor: '#ffffff' }
    }
}

function renderTextObject(obj: TextObject) {
    return (
        <div
            key={obj.id}
            className={`${styles.object} ${styles.textObject}`}
            style={{
                left: obj.position.x,
                top: obj.position.y,
                width: obj.size.width,
                height: obj.size.height,
                textAlign: obj.textLayout,
            }}
        >
            {obj.spans.map((span, index) => {
                const decorations: string[] = []
                if (span.style.fontStyle.includes('underline')) decorations.push('underline')
                if (span.style.fontStyle.includes('strikethrough')) decorations.push('line-through')

                return (
                    <span
                        key={index}
                        style={{
                            fontFamily: span.style.fontFamily,
                            fontSize: span.style.fontSize,
                            color: span.style.fontColor,
                            fontWeight: span.style.fontStyle.includes('bold') ? 'bold' : 'normal',
                            fontStyle: span.style.fontStyle.includes('italic') ? 'italic' : 'normal',
                            textDecoration: decorations.length > 0 ? decorations.join(' ') : 'none',
                        }}
                    >
                        {span.text}
                    </span>
                )
            })}
        </div>
    )
}

function renderImageObject(obj: ImageObject) {
    const filterParts: string[] = []
    if (obj.filters?.blur !== undefined) {
        filterParts.push(`blur(${obj.filters.blur}px)`)
    }
    if (obj.filters?.brightness !== undefined) {
        filterParts.push(`brightness(${obj.filters.brightness})`)
    }

    return (
        <div
            key={obj.id}
            className={styles.object}
            style={{
                left: obj.position.x,
                top: obj.position.y,
                width: obj.size.width,
                height: obj.size.height,
            }}
        >
            <img
                src={obj.src}
                alt=""
                className={styles.imageObject}
                style={filterParts.length > 0 ? { filter: filterParts.join(' ') } : undefined}
            />
        </div>
    )
}

function renderFigureObject(obj: FigureObject) {
    const { width, height } = obj.size
    const { shape, fillColor, strokeColor, strokeWidth } = obj.figureStyle
    const halfStroke = strokeWidth / 2

    return (
        <svg
            key={obj.id}
            className={styles.object}
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{
                left: obj.position.x,
                top: obj.position.y,
            }}
        >
            {shape === 'rectangle' && (
                <rect
                    x={halfStroke}
                    y={halfStroke}
                    width={Math.max(0, width - strokeWidth)}
                    height={Math.max(0, height - strokeWidth)}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                />
            )}
            {shape === 'circle' && (
                <ellipse
                    cx={width / 2}
                    cy={height / 2}
                    rx={Math.max(0, width / 2 - halfStroke)}
                    ry={Math.max(0, height / 2 - halfStroke)}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                />
            )}
            {shape === 'triangle' && (
                <polygon
                    points={`${width / 2},${halfStroke} ${width - halfStroke},${height - halfStroke} ${halfStroke},${height - halfStroke}`}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                />
            )}
        </svg>
    )
}

function renderObject(obj: SlideObject) {
    switch (obj.type) {
        case 'text':
            return renderTextObject(obj)
        case 'image':
            return renderImageObject(obj)
        case 'figure':
            return renderFigureObject(obj)
    }
}

function PresentationThumbnail({ slide }: PresentationThumbnailProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const [scale, setScale] = useState(0.3)

    useEffect(() => {
        const el = containerRef.current
        if (!el) return

        const updateScale = () => {
            if (el.clientWidth > 0) {
                setScale(el.clientWidth / SLIDE_WIDTH)
            }
        }

        updateScale()

        const observer = new ResizeObserver(updateScale)
        observer.observe(el)

        return () => observer.disconnect()
    }, [])

    if (!slide) {
        return (
            <div className={styles.container}>
                <div className={styles.empty}>Нет слайдов</div>
            </div>
        )
    }

    return (
        <div ref={containerRef} className={styles.container}>
            <div
                className={styles.slideCanvas}
                style={{
                    width: SLIDE_WIDTH,
                    height: SLIDE_HEIGHT,
                    transform: `scale(${scale})`,
                    ...getBackgroundStyle(slide.background),
                }}
            >
                {slide.objects.map(renderObject)}
            </div>
        </div>
    )
}

export { PresentationThumbnail }