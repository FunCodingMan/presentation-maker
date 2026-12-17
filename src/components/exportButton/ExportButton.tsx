import { useAppDispatch } from '../../store/hooks.js'
import { setToast } from '../../store/slices/uiSlice.js'
import { validatePresentation } from '../../utils/validate.js'
import type { Presentation } from '../../schemas/presentation.js'
import { Button } from '../common/button/Button.js'

type ExportButtonProps = {
    presentation: Presentation
}

function ExportButton({ presentation }: ExportButtonProps) {
    const dispatch = useAppDispatch()

    const handleExport = () => {
        const validation = validatePresentation(presentation)
        if (!validation.ok) {
            const errorList = validation.errors.join('\n')
            dispatch(setToast({ message: `Экспорт невозможен:\n${errorList}`, type: 'error' }))
            return
        }

        try {
            const jsonString = JSON.stringify(validation.data, null, 2)
            const blob = new Blob([jsonString], { type: 'application/json' })
            const url = URL.createObjectURL(blob)

            const link = document.createElement('a')
            link.href = url
            link.download = `${presentation.name || 'presentation'}.json`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)

            dispatch(setToast({ message: 'Презентация сохранена в JSON', type: 'success' }))
        } catch {
            dispatch(setToast({ message: 'Ошибка при сохранении файла', type: 'error' }))
        }
    }

    return <Button text="Скачать JSON" onClick={handleExport} />
}

export { ExportButton }