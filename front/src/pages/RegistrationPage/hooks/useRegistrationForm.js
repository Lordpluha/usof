import { useRegister } from '@features/Auth'
import { zodResolver } from '@hookform/resolvers/zod'
import { setFormErrors } from '@shared/lib'
import { passwordValidation } from '@shared/validation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import z from 'zod'

export const RegistrationFormSchema = z.object({
  login: z.string().min(1, "Login is required"),
  email: z.email("Invalid email address").min(1, "Email is required"),
  password: passwordValidation
})

export const useRegistrationForm = () => {
  const { registerAsync, isRegistering, registerError } = useRegister()

  const form = useForm({
    resolver: zodResolver(RegistrationFormSchema),
    defaultValues: {
      login: '',
      password: '',
      email: ''
    },
  })

  const loginValue = form.watch("login")
  const emailValue = form.watch("email")

  useEffect(() => {
    if (loginValue === '') {
      form.setValue('login', emailValue)
    }
  }, [emailValue, form, loginValue])

  const onSubmit = async (values) => {
    try {
      await registerAsync(values)
    } catch (error) {
      // Используем утилиту для установки ошибок в форму
      setFormErrors(error, form)
    }
  }

  return {
    onSubmit,
    form,
    isLoading: isRegistering,
    error: registerError
  }
}