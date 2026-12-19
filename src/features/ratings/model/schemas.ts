import { z } from 'zod'

export const ratingFormSchema = z.object({
    showId: z.coerce
        .number({
            required_error: 'Оберіть серіал зі списку пошуку.',
            invalid_type_error: 'Оберіть серіал зі списку пошуку.',
        })
        .int('ID серіалу має бути цілим числом.')
        .positive('ID серіалу має бути більшим за 0.'),
    userRating: z.coerce
        .number({ invalid_type_error: 'Оберіть оцінку від 1 до 10.' })
        .int('Оцінка має бути цілим числом.')
        .min(1, 'Мінімальна оцінка — 1.')
        .max(10, 'Максимальна оцінка — 10.'),
    note: z
        .string()
        .trim()
        .max(300, 'Нотатка не може перевищувати 300 символів.')
        .optional()
        .default(''),
})

export type RatingFormValues = z.infer<typeof ratingFormSchema>

export const watchlistEntryFormSchema = z.object({
    showId: z.coerce
        .number({
            required_error: 'Оберіть серіал зі списку пошуку.',
            invalid_type_error: 'Оберіть серіал зі списку пошуку.',
        })
        .int('ID серіалу має бути цілим числом.')
        .positive('ID серіалу має бути більшим за 0.'),
    status: z.enum(['planned', 'watching', 'completed'], {
        errorMap: () => ({ message: 'Оберіть коректний статус перегляду.' }),
    }),
    note: z
        .string()
        .trim()
        .max(300, 'Нотатка не може перевищувати 300 символів.')
        .optional()
        .default(''),
})

export type WatchlistEntryFormValues = z.infer<typeof watchlistEntryFormSchema>