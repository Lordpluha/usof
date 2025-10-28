import { zodResolver } from "@hookform/resolvers/zod"
import { cn } from "@shared/lib"
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot
} from "@shared/ui"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { useConfirmPasswordReset } from "../hooks"
import { confirmPasswordResetSchema } from "../validation"

export function OTPForm({ className, email, onSuccess, onResend, ...props }) {
  const [resendCooldown, setResendCooldown] = useState(0)
  const confirmReset = useConfirmPasswordReset()

  const form = useForm({
    resolver: zodResolver(confirmPasswordResetSchema),
    defaultValues: {
      code: '',
      password: '',
      confirmPassword: ''
    }
  })

  const onSubmit = async (values) => {
    try {
      await confirmReset.mutateAsync({
        code: values.code,
        password: values.password
      })
      onSuccess?.()
    } catch (error) {
      if (error.message.includes('code') || error.message.includes('expired')) {
        form.setError('code', {
          type: 'manual',
          message: error.message || 'Invalid or expired code'
        })
      } else {
        form.setError('root', {
          type: 'manual',
          message: error.message || 'Failed to reset password'
        })
      }
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0) return

    try {
      await onResend?.()
      // Запускаем 60-секундный кулдаун
      setResendCooldown(60)
      const timer = setInterval(() => {
        setResendCooldown(prev => {
          if (prev <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } catch {
      // Ошибка уже обработана в родительском компоненте
    }
  }

  return (
    <Form {...form}>
      <form className={cn("flex flex-col gap-6", className)} onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Enter verification code</h1>
          <p className="text-muted-foreground text-sm text-balance">
            We sent a 6-digit code to {email ? <span className="font-medium">{email}</span> : 'your email'}.
          </p>
        </div>

        <div className="grid gap-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Verification Code</FormLabel>
                <FormControl>
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={6}
                      value={field.value}
                      onChange={field.onChange}
                    >
                      <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Enter your new password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Confirm your new password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.formState.errors.root && (
            <p className="text-sm text-destructive text-center">
              {form.formState.errors.root.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={confirmReset.isPending}
        >
          {confirmReset.isPending ? 'Resetting...' : 'Reset Password'}
        </Button>

        <div className="text-center">
          <p className="text-muted-foreground text-sm">
            Didn&apos;t receive the code?{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0}
              className="text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend'}
            </button>
          </p>
        </div>
      </form>
    </Form>
  )
}
