import { z } from 'zod'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const LoginSchema = z.object({
    email: z.string().trim().regex(EMAIL_REGEX, 'Некорректный формат email'),
    password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
})

const RegisterSchema = z
    .object({
        email: z.string().trim().regex(EMAIL_REGEX, 'Некорректный формат email'),
        password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
        passwordConfirm: z.string(),
    })
    .refine((data) => data.password === data.passwordConfirm, {
        message: 'Пароли не совпадают',
        path: ['passwordConfirm'],
    })

type LoginInput = z.infer<typeof LoginSchema>
type RegisterInput = z.infer<typeof RegisterSchema>

export {
    LoginSchema,
    RegisterSchema
}

export type {
    LoginInput,
    RegisterInput
}