import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getPresentation } from '../../services/presentation.js'
import type { Presentation } from '../../schemas/presentation.js'
import { PreviewOverlay } from '../../components/previewOverlay/PreviewOverlay.js'
import { Button } from '../../components/common/button/Button.js'

function ViewPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [presentation, setPresentation] = useState<Presentation | null>(null)
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!id) return
        let cancelled = false

        getPresentation(id)
            .then((data) => {
                if (!cancelled) {
                    setPresentation(data)
                    setCurrentSlideIndex(0)
                    setLoading(false)
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setError('Презентация не найдена')
                    setLoading(false)
                }
            })

        return () => {
            cancelled = true
        }
    }, [id])

    const handleNext = useCallback(() => {
        if (!presentation) return
        setCurrentSlideIndex((prev) => Math.min(prev + 1, presentation.slides.length - 1))
    }, [presentation])

    const handlePrev = useCallback(() => {
        setCurrentSlideIndex((prev) => Math.max(prev - 1, 0))
    }, [])

    const handleClose = useCallback(() => {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {})
        }
        navigate('/')
    }, [navigate])

    if (loading) {
        return <div style={{ padding: 24 }}>Загрузка...</div>
    }

    if (error || !presentation) {
        return (
            <div style={{ padding: 24 }}>
                <p>{error || 'Презентация не найдена'}</p>
                <Button text="К списку презентаций" onClick={() => navigate('/')} />
            </div>
        )
    }

    if (presentation.slides.length === 0) {
        return (
            <div style={{ padding: 24 }}>
                <p>В презентации нет слайдов</p>
                <Button text="К списку презентаций" onClick={() => navigate('/')} />
            </div>
        )
    }

    const activeSlideId = presentation.slides[currentSlideIndex]?.id ?? null

    return (
        <PreviewOverlay
            slides={presentation.slides}
            activeSlideId={activeSlideId}
            onNextSlide={handleNext}
            onPrevSlide={handlePrev}
            onClose={handleClose}
        />
    )
}

export { ViewPage }