import { useCallback, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { SlideView } from '../../slideView/SlideView.js'
import type { Presentation } from '../../../model/types/presentation.js'

const SLIDE_WIDTH = 1000
const SLIDE_HEIGHT = 562

function usePdfExport() {
    const [isExporting, setIsExporting] = useState(false)

    const exportToPdf = useCallback(async (presentation: Presentation) => {
        if (isExporting || presentation.slides.length === 0) return

        setIsExporting(true)

        const container = document.createElement('div')
        container.style.position = 'fixed'
        container.style.left = '-10000px'
        container.style.top = '0'
        container.style.pointerEvents = 'none'
        document.body.appendChild(container)

        const tempRoot = createRoot(container)

        try {
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'px',
                format: [SLIDE_WIDTH, SLIDE_HEIGHT],
                hotfixes: ['px_scaling'],
            })

            const slidesMarkup = presentation.slides.map((slide) => (
                <div
                    className="slide-canvas"
                    key={slide.id}
                    style={{ width: `${SLIDE_WIDTH}px`, height: `${SLIDE_HEIGHT}px` }}
                >
                    <SlideView slide={slide} readonly />
                </div>
            ))

            flushSync(() => {
                tempRoot.render(slidesMarkup)
            })

            const images = Array.from(container.querySelectorAll('img'))
            await Promise.all(
                images.map((img) =>
                    img.complete
                        ? Promise.resolve()
                        : new Promise<void>((resolve) => {
                              img.onload = () => resolve()
                              img.onerror = () => resolve()
                          })
                )
            )

            const slideElements = container.querySelectorAll<HTMLElement>('.slide-canvas')

            for (let i = 0; i < slideElements.length; i++) {
                const canvas = await html2canvas(slideElements[i], {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                })
                const imgData = canvas.toDataURL('image/png')

                if (i > 0) {
                    pdf.addPage([SLIDE_WIDTH, SLIDE_HEIGHT], 'landscape')
                }

                pdf.addImage(imgData, 'PNG', 0, 0, SLIDE_WIDTH, SLIDE_HEIGHT)
            }

            pdf.save(`${presentation.name.trim() || 'presentation'}.pdf`)
        } catch (err) {
            console.error('Ошибка при экспорте в PDF:', err)
        } finally {
            tempRoot.unmount()
            container.remove()
            setIsExporting(false)
        }
    }, [isExporting])

    return { exportToPdf, isExporting }
}

export { usePdfExport }