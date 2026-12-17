import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getPresentation } from '../../services/presentation.js'
import type { Presentation } from '../../schemas/presentation.js'
import { PreviewOverlay } from '../../components/previewOverlay/PreviewOverlay.js'
import { Button } from '../../components/common/button/Button.js'
import { Spinner } from '../../components/common/spinner/Spinner.js'

function ViewPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [presentation, setPresentation] = useState<Presentation | null>(null)
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadAttempt, setReloadAttempt] = useState(0)

    useEffect(() => {
        if (!id) return
        let cancelled = false

        setLoading(true)
        setError(null)

        getPresentation(id)
            .then((data) => {
                if (!cancelled) {
                    setPresentation(data)
                    setCurrentSlideIndex(0)
                    setLoading(false)
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : 'Презентация не найдена')
                    setLoading(false)
                }
            })

        return () => {
            cancelled = true
        }
    }, [id, reloadAttempt])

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
        return <Spinner label="Загрузка презентации..." />
    }

    if (error || !presentation) {
        return (
            <div style={{ padding: 32, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
                <p style={{ color: '#c62828', margin: 0 }}>{error || 'Презентация не найдена'}</p>
                <div style={{ display: 'flex', gap: 10 }}>
                    <Button text="Повторить" onClick={() => setReloadAttempt((n) => n + 1)} />
                    <Button text="К списку презентаций" onClick={() => navigate('/')} />
                </div>
            </div>
        )
    }

    if (presentation.slides.length === 0) {
        return (
            <div style={{ padding: 32, textAlign: 'center' }}>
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