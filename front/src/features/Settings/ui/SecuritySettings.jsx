import { Manage2FA } from "@features/Auth"
import { ChangePasswordForm } from "@features/ChangePassword"
import { Separator } from "@shared/ui"

export const SecuritySettings = () => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Security</h3>
        <p className="text-sm text-muted-foreground">
          Manage your account security settings
        </p>
      </div>

      <Separator />

      <Manage2FA />

      <Separator />

      <ChangePasswordForm />
    </div>
  )
}