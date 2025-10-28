import { emailValidation, passwordValidation } from '@shared/validation'
import z from 'zod'

export const resetCodeValidation = z
  .string()
  .length(6, 'Reset code must be exactly 6 characters')
  // .regex(/^\d{6}$/, 'Reset code must contain only digits')

export const requestPasswordResetSchema = z.object({
  email: emailValidation
})

export const confirmPasswordResetSchema = z.object({
  code: resetCodeValidation,
  password: passwordValidation,
  confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords don't match",
    path: ["confirmPassword"]
  }
)