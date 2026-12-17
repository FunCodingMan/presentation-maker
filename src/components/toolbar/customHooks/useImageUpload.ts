import { useCallback, useRef, useState } from 'react'
import { generateId } from '../../../model/functions/presentation.js'
import { uploadImage } from '../../../services/storage.js'
import { useAppDispatch } from '../../../store/hooks.js'
import { addImageObject } from '../../../store/slices/presentationSlice.js'
import { setToast } from '../../../store/slices/uiSlice.js'

type UseImageUploadProps = {
    activeSlideId: string | null
}

function useImageUpload({ activeSlideId }: UseImageUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const dispatch = useAppDispatch()
    const [isUploading, setIsUploading] = useState(false)

    const chooseFile = useCallback(() => {
        fileInputRef.current?.click()
    }, [])

    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !activeSlideId) return

        setIsUploading(true)
        try {
            const url = await uploadImage(file)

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

            dispatch(setToast({ message: 'Изображение загружено', type: 'success' }))
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Ошибка загрузки изображения'
            dispatch(setToast({ message, type: 'error' }))
        } finally {
            setIsUploading(false)
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }, [activeSlideId, dispatch])

    return {
        fileInputRef,
        handleFileChange,
        chooseFile,
        isUploading,
    }
}

export { useImageUpload }