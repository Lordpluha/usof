import { use2FAStatus } from "@features/Auth"
import { cn } from "@shared/lib"
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from "@shared/ui"
import { useState } from "react"
import { Disable2FA } from "./Disable2FA"
import { Setup2FA } from "./Setup2FA"

export const Manage2FA = ({ className, ...props }) => {
  const [mode, setMode] = useState('view') // 'view', 'setup', 'disable'
  const { data: status, isLoading, refetch } = use2FAStatus()

  const handleSetupComplete = () => {
    setMode('view')
    refetch()
  }

  const handleDisableSuccess = () => {
    setMode('view')
    refetch()
  }

  if (isLoading) {
    return (
      <Card className={cn("", className)} {...props}>
        <CardHeader>
          <CardTitle>Two-Factor Authentication</CardTitle>
          <CardDescription>
            Add an extra layer of security to your account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-10 w-32" />
        </CardContent>
      </Card>
    )
  }

  if (mode === 'setup') {
    return (
      <Card className={cn("", className)} {...props}>
        <CardHeader>
          <CardTitle>Two-Factor Authentication</CardTitle>
          <CardDescription>
            Set up 2FA to secure your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Setup2FA onComplete={handleSetupComplete} />
          <div className="mt-4">
            <Button variant="outline" onClick={() => setMode('view')}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (mode === 'disable') {
    return (
      <Card className={cn("", className)} {...props}>
        <CardHeader>
          <CardTitle>Two-Factor Authentication</CardTitle>
          <CardDescription>
            Disable 2FA for your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Disable2FA onSuccess={handleDisableSuccess} />
          <div className="mt-4">
            <Button variant="outline" onClick={() => setMode('view')}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("", className)} {...props}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Two-Factor Authentication
        </CardTitle>
        <CardDescription>
          Add an extra layer of security to your account
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {status?.is2FAEnabled ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-green-50 border-green-200">
              <div>
                <p className="font-medium text-green-800">2FA is enabled</p>
                <p className="text-sm text-green-600">
                  Your account is protected with two-factor authentication
                </p>
                {status.backupCodesCount !== undefined && (
                  <p className="text-xs text-green-600 mt-1">
                    {status.backupCodesCount} backup codes remaining
                  </p>
                )}
              </div>
              <div className="text-green-600 text-2xl">🔒</div>
            </div>

            <Button
              variant="destructive"
              onClick={() => setMode('disable')}
            >
              Disable 2FA
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50 border-yellow-200">
              <div>
                <p className="font-medium text-yellow-800">2FA is disabled</p>
                <p className="text-sm text-yellow-600">
                  Enable 2FA to secure your account with an authenticator app
                </p>
              </div>
              <div className="text-yellow-600 text-2xl">🔓</div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">What you'll need:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• An authenticator app (Google Authenticator, Authy, etc.)</li>
                <li>• Your current password</li>
                <li>• A few minutes to complete setup</li>
              </ul>
            </div>

            <Button onClick={() => setMode('setup')}>
              Enable 2FA
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}