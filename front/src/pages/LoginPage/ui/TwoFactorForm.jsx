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
  InputOTPSlot
} from "@shared/ui"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useTwoFactorForm } from "../hooks"

const twoFactorSchema = z.object({
  token: z.string().min(6, "Enter 6-digit code").max(8, "Code too long")
})

export const TwoFactorForm = ({ className, loginData, onSuccess, onBack, ...props }) => {
  const { handleSubmit: handle2FA, isLoading } = useTwoFactorForm({
    loginData,
    onSuccess,
    onBack
  })

  const form = useForm({
    resolver: zodResolver(twoFactorSchema),
    defaultValues: { token: '' }
  })

  const handleSubmit = (values) => {
    handle2FA(values.token)
  }

  return (
    <div className={cn("space-y-6", className)} {...props}>
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Enter Two-Factor Code</h2>
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code from your authenticator app
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="token"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">2FA Code</FormLabel>
                <FormControl>
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={8}
                      value={field.value}
                      onChange={field.onChange}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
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

          <div className="space-y-3">
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? 'Verifying...' : 'Continue'}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={onBack}
            >
              Back to Login
            </Button>
          </div>
        </form>
      </Form>

      <div className="text-center">
        <p className="text-xs text-muted-foreground">
          Lost your device? Use a backup code or contact support
        </p>
      </div>
    </div>
  )
}