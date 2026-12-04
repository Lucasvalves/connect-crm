import { z } from 'zod'

const emailEntry = z.object({
  id: z.string().uuid().optional(),
  email: z.string().email({ message: 'Invalid email address' }),
})

const phoneEntry = z.object({
  id: z.string().uuid().optional(),
  phone: z
    .string()
    .min(8, { message: 'Phone must be at least 8 characters' })
    .regex(/^\+?[\d\s\-()]+$/, { message: 'Invalid phone format' }),
})

export const createContactSchema = z.object({
  fullName: z
    .string()
    .min(2, { message: 'Full name must be at least 2 characters' })
    .max(100, { message: 'Full name must be at most 100 characters' }),
  customerId: z.string().uuid({ message: 'Invalid customer ID' }),
  emails: z
    .array(emailEntry)
    .min(1, { message: 'At least one email is required' }),
  phones: z
    .array(phoneEntry)
    .min(1, { message: 'At least one phone is required' }),
})

export const updateContactSchema = z.object({
  fullName: z
    .string()
    .min(2, { message: 'Full name must be at least 2 characters' })
    .max(100)
    .optional(),
  emails: z.array(emailEntry).optional(),
  phones: z.array(phoneEntry).optional(),
})
