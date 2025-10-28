import { DevTool } from "@hookform/devtools"
import { zodResolver } from "@hookform/resolvers/zod"
import { cn } from "@shared/lib"
import { Button, Form, FormControl, FormField, FormItem, FormLabel, FormMessage, Input } from "@shared/ui"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { useRequestPasswordReset } from "../hooks"
import { requestPasswordResetSchema } from "../validation"

export const EmailForm = ({ className, onSuccess, ...etcFormProps }) => {
  const requestReset = useRequestPasswordReset()

  const form = useForm({
    resolver: zodResolver(requestPasswordResetSchema),
    defaultValues: {
      email: ''
    }
  })

  const onSubmit = async (values) => {
    try {
      await requestReset.mutateAsync(values.email)
      onSuccess?.(values.email)
    } catch (error) {
      form.setError('email', {
        type: 'manual',
        message: error.message || 'Failed to send reset code'
      })
    }
  }

  return (
    <>
      <Form {...form}>
        <form className={cn("flex flex-col gap-6", className)} onSubmit={form.handleSubmit(onSubmit)} {...etcFormProps}>
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">Reset your password</h1>
            <p className="text-muted-foreground text-sm text-balance">
              Enter your email below to reset your password
            </p>
          </div>
          <div className="grid gap-6">
            <div className="grid gap-3">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter your email address"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={requestReset.isPending}
            >
              {requestReset.isPending ? 'Sending...' : 'Send reset code'}
            </Button>
          </div>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Remember your password?{' '}
              <Link to="/auth/login" className="text-primary hover:underline">
                Back to login
              </Link>
            </p>
          </div>
        </form>
      </Form>

      <DevTool control={form.control} />
    </>
  )
}
