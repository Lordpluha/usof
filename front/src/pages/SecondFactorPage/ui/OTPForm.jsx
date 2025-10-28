import { useVerify2FA } from "@features/Auth"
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
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot
} from "@shared/ui"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const otpSchema = z.object({
  token: z.string().min(6, "Enter 6-digit code").max(8, "Code too long")
})

export function OTPForm({ className, onSuccess, onError, ...props }) {
  const verify2FA = useVerify2FA()

  const form = useForm({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      token: ''
    }
  })

  const onSubmit = async (values) => {
    try {
      await verify2FA.mutateAsync(values.token)
      toast.success('2FA verification successful')
      onSuccess?.()
    } catch (error) {
      const errorMessage = error.message || '2FA verification failed'
      form.setError('token', {
        type: 'manual',
        message: errorMessage
      })
      onError?.(error)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-2xl font-bold">Enter verification code</h1>
        <p className="text-muted-foreground text-sm text-balance">
          Enter the 6-digit code from your authenticator app.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="token"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">
                  Verification code
                </FormLabel>
                <FormControl>
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={8}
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

          <Button
            type="submit"
            className="w-full"
            disabled={verify2FA.isPending}
          >
            {verify2FA.isPending ? 'Verifying...' : 'Verify'}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Lost your device? Use a backup code or contact support
          </p>
        </form>
      </Form>
    </div>
  )
}
