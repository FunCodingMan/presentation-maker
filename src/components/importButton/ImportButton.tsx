import { useCallback, useRef } from 'react'
import { useAppDispatch } from '../../store/hooks.js'
import { validatePresentation } from '../../utils/validate.js'
import { setPresentation } from '../../store/slices/presentationSlice.js'
import { clearHistory } from '../../store/slices/historySlice.js'
import { setToast } from '../../store/slices/uiSlice.js'
import type { Presentation } from '../../schemas/presentation.js'
import { Button } from '../common/button/Button.js'

type ImportButtonProps = {
    currentPresentationId?: string
    onImported?: (presentation: Presentation) => void | Promise<void>
}

function ImportButton({ currentPresentationId, onImported }: ImportButtonProps) {
    const dispatch = useAppDispatch()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = useCallback(
        async (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0]
            if (!file) return

            try {
                const text = await file.text()

                let parsed: unknown
                try {
                    parsed = JSON.parse(text)
                } catch {
                    dispatch(setToast({ message: 'Файл не является валидным JSON', type: 'error' }))
                    return
                }

                const validation = validatePresentation(parsed)
                if (!validation.ok) {
                    const errorList = validation.errors.join('\n')
                    dispatch(
                        setToast({
                            message: `Невалидная структура файла:\n${errorList}`,
                            type: 'error',
                        }),
                    )
                    return
                }

                const imported = validation.data

                if (onImported) {
                    await onImported(imported)
                } else {
                    const nextPresentation: Presentation = currentPresentationId
                        ? { ...imported, id: currentPresentationId }
                        : imported

                    dispatch(setPresentation(nextPresentation))
                    dispatch(clearHistory())
                    dispatch(setToast({ message: `Загружено: ${imported.name}`, type: 'success' }))
                }
            } catch {
                dispatch(setToast({ message: 'Ошибка при загрузке файла', type: 'error' }))
            } finally {
                if (fileInputRef.current) {
                    fileInputRef.current.value = ''
                }
            }
        },
        [currentPresentationId, dispatch, onImported],
    )

    return (
        <>
            <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />
            <Button text="Загрузить JSON" onClick={() => fileInputRef.current?.click()} />
        </>
    )
}

export { ImportButton }