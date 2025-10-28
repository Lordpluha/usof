import { useLogin } from '@features/Auth'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import z from 'zod'

export const LoginFormSchema = z.object({
  login: z.string().min(1, "Login is required"),
  password: z.string()
})

export const useLoginForm = ({ onRequires2FA } = {}) => {
  const { login, isLoggingIn, loginError, requires2FA } = useLogin()

  const form = useForm({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      login: "Some1",
      password: "Some1@gmail.com",
    },
  })

  // Отслеживаем требование 2FA
  useEffect(() => {
    if (requires2FA) {
      onRequires2FA?.(form.getValues())
    }
  }, [requires2FA, onRequires2FA, form])

  const onSubmit = async (values) => {
    login(values)
  }

  return {
    onSubmit,
    form,
    isLoading: isLoggingIn,
    error: loginError,
    requires2FA
  }
}