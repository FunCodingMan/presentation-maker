import { useCallback, useRef } from 'react'
import { generateId } from '../../../model/functions/presentation.js'
import { useAppDispatch } from '../../../store/hooks.js'
import { addImageObject } from '../../../store/slices/presentationSlice.js'

type UseImageUploadProps = {
    activeSlideId: string | null
}

function useImageUpload({ activeSlideId }: UseImageUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const dispatch = useAppDispatch()

    const chooseFile = useCallback(() => {
        fileInputRef.current?.click()
    }, [])

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !activeSlideId) return

        if (!file.type.startsWith('image/')) {
            alert('Пожалуйста, выберите файл изображения.')
            return
        }

        const reader = new FileReader()

        reader.onload = (event) => {
            const url = event.target?.result
            if (typeof url !== 'string') return

            dispatch(addImageObject({
                slideId: activeSlideId,
                args: {
                    id: generateId(),
                    url,
                    position: { x: 200, y: 150 },
                    size: { width: 300, height: 200 },
                    filters: {},
                },
            }))
        }

        reader.readAsDataURL(file)
        e.target.value = ''
    }, [activeSlideId, dispatch])

    return {
        fileInputRef,
        handleFileChange,
        chooseFile,
    }
}

export { useImageUpload }
