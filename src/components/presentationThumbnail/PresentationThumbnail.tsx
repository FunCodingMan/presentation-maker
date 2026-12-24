import { useEffect, useRef, useState } from 'react'
import type { Slide } from '../../schemas/presentation.js'
import { SlideView } from '../slideView/SlideView.js'
import styles from './PresentationThumbnail.module.css'

const SLIDE_WIDTH = 1000
const SLIDE_HEIGHT = 562

type PresentationThumbnailProps = {
    slide?: Slide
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
                }}
            >
                <SlideView slide={slide} readonly={true} />
            </div>
        </div>
    )
}

export { PresentationThumbnail }