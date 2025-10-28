import { Manage2FA } from '@features/Auth'
import { ChangePasswordForm } from '@features/ChangePassword'
import { Button, Card, CardContent, Separator } from '@shared/ui'
import {
  Lock
} from 'lucide-react'
import { useState } from 'react'

export const ProfileSettings = () => {
  const [showPasswordForm, setShowPasswordForm] = useState(false)

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Account Settings</h3>
        <div className="space-y-4">
          {/* Change Password */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Change Password</h4>
                  <p className="text-sm text-muted-foreground">
                    Change password to enhance account security
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                >
                  <Lock className="h-4 w-4 mr-2" />
                  {showPasswordForm ? 'Hide' : 'Change'}
                </Button>
              </div>
              {showPasswordForm && (
                <div className="mt-4">
                  <ChangePasswordForm />
                </div>
              )}
            </CardContent>
          </Card>

          <Manage2FA />
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-lg font-semibold mb-4 text-destructive">Danger zone</h3>
        <Card className="border-destructive/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-destructive">Delete account</h4>
                <p className="text-sm text-muted-foreground">
                  Remove your account and all associated data permanently
                </p>
              </div>
              <Button variant="destructive" size="sm">
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}