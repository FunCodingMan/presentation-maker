import { z } from 'zod'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const RegisterBodySchema = z.object({
    email: z
        .string()
        .trim()
        .regex(EMAIL_REGEX, 'Некорректный формат email')
        .toLowerCase(),
    password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
})

export const LoginBodySchema = z.object({
    email: z
        .string()
        .trim()
        .regex(EMAIL_REGEX, 'Некорректный формат email')
        .toLowerCase(),
    password: z.string().min(1, 'Пароль обязателен'),
})

const PointSchema = z.object({
    x: z.number(),
    y: z.number(),
})

const SizeSchema = z.object({
    width: z.number(),
    height: z.number(),
})

const AnimationSchema = z.object({
    type: z.enum(['fade-in', 'slide-in', 'bounce']),
    duration: z.number(),
    delay: z.number(),
})

const FilterSchema = z.object({
    blur: z.number().optional(),
    brightness: z.number().optional(),
})

const FigureStyleSchema = z.object({
    shape: z.enum(['rectangle', 'circle', 'triangle']),
    fillColor: z.string(),
    strokeColor: z.string(),
    strokeWidth: z.number(),
})

const TextStyleSchema = z.object({
    fontFamily: z.string(),
    fontSize: z.number(),
    fontColor: z.string(),
    fontStyle: z.array(z.enum(['bold', 'italic', 'underline', 'strikethrough'])),
})

const TextSpanSchema = z.object({
    text: z.string(),
    style: TextStyleSchema,
})

const BaseObjectSchema = z.object({
    id: z.string(),
    position: PointSchema,
    size: SizeSchema,
    animation: AnimationSchema.optional(),
})

const SlideObjectSchema = z.discriminatedUnion('type', [
    BaseObjectSchema.extend({
        type: z.literal('text'),
        spans: z.array(TextSpanSchema),
        textLayout: z.enum(['left', 'center', 'right']),
    }),
    BaseObjectSchema.extend({
        type: z.literal('image'),
        src: z.string(),
        filters: FilterSchema.optional(),
    }),
    BaseObjectSchema.extend({
        type: z.literal('figure'),
        figureStyle: FigureStyleSchema,
    }),
])

const BackgroundSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('none') }),
    z.object({ type: z.literal('color'), color: z.string() }),
    z.object({ type: z.literal('image'), src: z.string() }),
    z.object({
        type: z.literal('gradient'),
        colors: z.array(z.string()).min(2),
        angle: z.number().optional(),
        gradientType: z.enum(['linear', 'radial']).optional(),
    }),
])

const SlideSchema = z.object({
    id: z.string(),
    name: z.string().optional(),
    background: BackgroundSchema,
    objects: z.array(SlideObjectSchema),
})

const PresentationDataSchema = z.object({
    slides: z.array(SlideSchema),
    activeSlideId: z.string().optional(),
})

export const PresentationDataJsonSchema = z.string().superRefine((raw, ctx) => {
    let parsed: unknown
    try {
        parsed = JSON.parse(raw)
    } catch {
        ctx.addIssue({
            code: 'custom',
            message: 'Некорректный JSON',
        })
        return
    }

    const result = PresentationDataSchema.safeParse(parsed)
    if (!result.success) {
        for (const issue of result.error.issues) {
            const fieldPath = issue.path.map(String).join('.')
            ctx.addIssue({
                code: 'custom',
                message: fieldPath ? `${fieldPath}: ${issue.message}` : issue.message,
            })
        }
    }
})

export const CreatePresentationBodySchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Название обязательно')
        .max(200, 'Максимум 200 символов'),
    data: PresentationDataJsonSchema,
})

export const UpdatePresentationBodySchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(1, 'Название обязательно')
            .max(200, 'Максимум 200 символов')
            .optional(),
        data: PresentationDataJsonSchema.optional(),
    })
    .refine((body) => body.name !== undefined || body.data !== undefined, {
        message: 'Нет полей для обновления',
    })

export function formatZodError(error: z.ZodError): string {
    return error.issues
        .map((issue) => {
            const fieldPath = issue.path.map(String).join('.')
            return fieldPath ? `${fieldPath}: ${issue.message}` : issue.message
        })
        .join('; ')
}