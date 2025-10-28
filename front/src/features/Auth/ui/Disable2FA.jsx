import { useDisable2FA } from "@features/Auth"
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
  Input
} from "@shared/ui"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const disableSchema = z.object({
  password: z.string().min(1, "Password is required")
})

export const Disable2FA = ({ className, onSuccess, ...props }) => {
  const disable2FA = useDisable2FA()

  const form = useForm({
    resolver: zodResolver(disableSchema),
    defaultValues: { password: '' }
  })

  const onSubmit = async (values) => {
    try {
      await disable2FA.mutateAsync(values.password)
      toast.success('2FA disabled successfully')
      onSuccess?.()
    } catch (error) {
      form.setError('password', {
        type: 'manual',
        message: error.message || 'Failed to disable 2FA'
      })
    }
  }

  return (
    <div className={cn("space-y-4", className)} {...props}>
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-destructive">Disable Two-Factor Authentication</h3>
        <p className="text-sm text-muted-foreground">
          This will make your account less secure. Enter your password to confirm.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current Password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            variant="destructive"
            className="w-full"
            disabled={disable2FA.isPending}
          >
            {disable2FA.isPending ? 'Disabling...' : 'Disable 2FA'}
          </Button>
        </form>
      </Form>
    </div>
  )
}