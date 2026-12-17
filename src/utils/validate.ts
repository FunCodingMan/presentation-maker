import { PresentationSchema, type Presentation } from '../schemas/presentation.js'

type ValidationResult =
    | { ok: true; data: Presentation }
    | { ok: false; errors: string[] }

function validatePresentation(data: unknown): ValidationResult {
    const result = PresentationSchema.safeParse(data)

    if (result.success) {
        return { ok: true, data: result.data }
    }

    const errors = result.error.issues.map((issue) => {
        const path = issue.path.map((part) => String(part)).join('.')
        return path ? `${path}: ${issue.message}` : issue.message
    })

    return { ok: false, errors }
}

export { validatePresentation }
export type { ValidationResult }