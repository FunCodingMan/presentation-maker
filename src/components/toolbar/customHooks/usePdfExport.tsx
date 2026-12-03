import { useCallback, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { SlideView } from '../../slideView/SlideView.js'
import type { Presentation } from '../../../model/types/presentation.js'
import { store } from '../../../store/index.js'

const SLIDE_WIDTH = 1000
const SLIDE_HEIGHT = 562
const PDF_WIDTH = 297
const PDF_HEIGHT = (PDF_WIDTH * SLIDE_HEIGHT) / SLIDE_WIDTH

function usePdfExport() {
    const [isExporting, setIsExporting] = useState(false)

    const exportToPdf = useCallback(async (presentation: Presentation) => {
        setIsExporting(true)

        const pdf = new jsPDF('l', 'mm', [PDF_WIDTH, PDF_HEIGHT])

        const newSlidesArray = presentation.slides.map((slide) => (
            <div
                className="slide-canvas"
                key={slide.id}
                style={{ width: `${SLIDE_WIDTH}px`, height: `${SLIDE_HEIGHT}px` }}
            >
                <SlideView slide={slide} readonly={true} />
            </div>
        ))

        const tempRoot = createRoot(document.getElementById('exportToPdfRoot')!)
        await tempRoot.render(
            <Provider store={store}>
                {newSlidesArray}
            </Provider>
        )

        const slideElements = document.querySelectorAll('.slide-canvas')

        for (let i = 0; i < slideElements.length; i++) {
            const canvas = await html2canvas(slideElements[i] as HTMLElement, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
            })
            const imgData = canvas.toDataURL('image/jpeg', 0.92)

            if (i > 0) {
                pdf.addPage()
            }

            pdf.addImage(imgData, 'JPEG', 0, 0, PDF_WIDTH, PDF_HEIGHT)
        }

        pdf.save(`${presentation.name}.pdf`)

        tempRoot.unmount()
        setIsExporting(false)
    }, [])

    return { exportToPdf, isExporting }
}

export { usePdfExport }
