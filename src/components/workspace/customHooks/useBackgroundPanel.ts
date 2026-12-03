import { useState, useCallback, useEffect, useRef } from 'react'
import { useAppDispatch } from '../../../store/hooks.js'
import {
    clearSlideBackground,
    setSlideBackgroundColor,
    setSlideBackgroundGradient,
    setSlideBackgroundImage,
} from '../../../store/slices/presentationSlice.js'
import type { Background } from '../../../model/types/slide.js'

type UseBackgroundPanelProps = {
    activeSlideId: string | null
    background: Background | null
    isVisible: boolean
}

export function useBackgroundPanel({
    activeSlideId,
    background,
    isVisible,
}: UseBackgroundPanelProps) {
    const dispatch = useAppDispatch()
    const colorInputRef = useRef<HTMLInputElement>(null)
    const [previewColor, setPreviewColor] = useState<string | null>(null)

    const [localColor, setLocalColor] = useState(
        background?.type === 'color' ? background.color : '#ffffff'
    )
    const [gradType, setGradType] = useState<'linear' | 'radial'>(
        background?.type === 'gradient' ? (background.gradientType || 'linear') : 'linear'
    )
    const [gradColor1, setGradColor1] = useState(
        background?.type === 'gradient' ? background.colors[0] : '#a18cd1'
    )
    const [gradColor2, setGradColor2] = useState(
        background?.type === 'gradient' ? background.colors[1] : '#fbc2eb'
    )
    const [gradAngle, setGradAngle] = useState(
        background?.type === 'gradient' ? (background.angle ?? 90) : 90
    )

    useEffect(() => {
        setPreviewColor(null)
        setLocalColor(background?.type === 'color' ? background.color : '#ffffff')

        if (background?.type === 'gradient') {
            setGradType(background.gradientType || 'linear')
            setGradColor1(background.colors[0] || '#a18cd1')
            setGradColor2(background.colors[1] || '#fbc2eb')
            setGradAngle(background.angle ?? 90)
        }
    }, [background])

    useEffect(() => {
        if (!isVisible) {
            setPreviewColor(null)
        }
    }, [isVisible, activeSlideId])

    const commitColor = useCallback((color: string) => {
        if (!activeSlideId) return
        dispatch(setSlideBackgroundColor({ slideId: activeSlideId, color }))
    }, [activeSlideId, dispatch])

    const handleColorChange = (color: string) => {
        setLocalColor(color)
        setPreviewColor(color)
    }

    useEffect(() => {
        const input = colorInputRef.current
        if (!input || !isVisible) return

        const handleNativeChange = (e: Event) => {
            const finalColor = (e.target as HTMLInputElement).value
            setPreviewColor(null)
            commitColor(finalColor)
        }

        input.addEventListener('change', handleNativeChange)
        return () => input.removeEventListener('change', handleNativeChange)
    }, [isVisible, commitColor])

    const handleClear = () => {
        if (!activeSlideId) return
        dispatch(clearSlideBackground({ slideId: activeSlideId }))
    }

    const handleGradientChange = () => {
        if (!activeSlideId) return
        dispatch(setSlideBackgroundGradient({
            slideId: activeSlideId,
            colors: [gradColor1, gradColor2],
            angle: gradAngle,
            gradientType: gradType,
        }))
    }

    const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !file.type.startsWith('image/') || !activeSlideId) return

        const reader = new FileReader()
        reader.onload = (event) => {
            const src = event.target?.result as string
            if (src) {
                dispatch(setSlideBackgroundImage({ slideId: activeSlideId, src }))
            }
        }
        reader.readAsDataURL(file)
        e.target.value = ''
    }, [activeSlideId, dispatch])

    return {
        previewColor,
        colorInputRef,
        localColor,
        handleColorChange,
        handleClear,
        handleImageUpload,
        gradType, setGradType,
        gradColor1, setGradColor1,
        gradColor2, setGradColor2,
        gradAngle, setGradAngle,
        handleGradientChange,
    }
}
