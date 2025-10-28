import { useEnable2FA, useSetup2FA } from "@features/Auth"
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
  InputOTPSlot
} from "@shared/ui"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const passwordSchema = z.object({
  password: z.string().min(1, "Password is required")
})

const enableSchema = z.object({
  token: z.string().min(6, "Enter 6-digit code"),
  password: z.string().min(1, "Password is required")
})

const STEPS = {
  PASSWORD: 'password',
  SETUP: 'setup',
  VERIFY: 'verify',
  COMPLETE: 'complete'
}

export const Setup2FA = ({ className, onComplete, ...props }) => {
  const [step, setStep] = useState(STEPS.PASSWORD)
  const [setupData, setSetupData] = useState(null)
  const [backupCodes, setBackupCodes] = useState(null)

  const setup2FA = useSetup2FA()
  const enable2FA = useEnable2FA()

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: '' }
  })

  const enableForm = useForm({
    resolver: zodResolver(enableSchema),
    defaultValues: { token: '', password: '' }
  })

  const handlePasswordSubmit = async (values) => {
    try {
      const result = await setup2FA.mutateAsync(values.password)
      setSetupData(result)
      enableForm.setValue('password', values.password)
      setStep(STEPS.SETUP)
    } catch (error) {
      passwordForm.setError('password', {
        type: 'manual',
        message: error.message || 'Failed to setup 2FA'
      })
    }
  }

  const handleEnableSubmit = async (values) => {
    try {
      const result = await enable2FA.mutateAsync(values)
      setBackupCodes(result.backupCodes)
      setStep(STEPS.COMPLETE)
      toast.success('2FA enabled successfully!')

      // Показать backup коды
      if (result.backupCodes && result.backupCodes.length > 0) {
        toast.info('Please save your backup codes in a secure place')
      }

      onComplete?.(result)
    } catch (error) {
      enableForm.setError('token', {
        type: 'manual',
        message: error.message || 'Failed to enable 2FA'
      })
    }
  }

  const goToVerify = () => {
    setStep(STEPS.VERIFY)
  }

  const goBack = () => {
    if (step === STEPS.VERIFY) {
      setStep(STEPS.SETUP)
    } else if (step === STEPS.SETUP) {
      setStep(STEPS.PASSWORD)
    }
  }

  const downloadBackupCodes = (codes) => {
    const content = `2FA Backup Codes for USOF\n\nGenerated: ${new Date().toLocaleString()}\n\n${codes.join('\n')}\n\nKeep these codes in a safe place. Each code can only be used once.`
    const blob = new Blob([content], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'usof-backup-codes.txt'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className={cn("space-y-6", className)} {...props}>
      {step === STEPS.PASSWORD && (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold">Enable Two-Factor Authentication</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Enter your password to begin setting up 2FA
            </p>
          </div>

          <Form {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4">
              <FormField
                control={passwordForm.control}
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
                className="w-full"
                disabled={setup2FA.isPending}
              >
                {setup2FA.isPending ? 'Setting up...' : 'Continue'}
              </Button>
            </form>
          </Form>
        </div>
      )}

      {step === STEPS.SETUP && setupData && (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold">Scan QR Code</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Scan this QR code with your authenticator app
            </p>
          </div>

          <div className="flex justify-center p-4">
            <img
              src={setupData.qrCode}
              alt="2FA QR Code"
              className="max-w-48 max-h-48 border rounded-lg"
            />
          </div>

          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Can't scan the QR code? Enter this key manually:
            </p>
            <code className="text-xs bg-muted px-2 py-1 rounded break-all">
              {setupData.manualEntryKey}
            </code>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={goBack} className="flex-1">
              Back
            </Button>
            <Button onClick={goToVerify} className="flex-1">
              I've Added the Account
            </Button>
          </div>
        </div>
      )}

      {step === STEPS.VERIFY && (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold">Verify Setup</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Enter the 6-digit code from your authenticator app
            </p>
          </div>

          <Form {...enableForm}>
            <form onSubmit={enableForm.handleSubmit(handleEnableSubmit)} className="space-y-4">
              <FormField
                control={enableForm.control}
                name="token"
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

              <div className="flex gap-2">
                <Button variant="outline" onClick={goBack} className="flex-1">
                  Back
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={enable2FA.isPending}
                >
                  {enable2FA.isPending ? 'Enabling...' : 'Enable 2FA'}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      )}

      {step === STEPS.COMPLETE && (
        <div className="space-y-4 text-center">
          <div className="text-green-600 text-4xl mb-4">✓</div>
          <h3 className="text-lg font-semibold">2FA Enabled Successfully!</h3>
          <p className="text-sm text-muted-foreground">
            Your account is now protected with two-factor authentication.
          </p>

          {backupCodes && (
            <div className="space-y-3">
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-yellow-800 mb-2">
                  Important: Save Your Backup Codes
                </h4>
                <p className="text-xs text-yellow-700 mb-3">
                  Keep these codes in a safe place. You can use them to access your account if you lose your authenticator device.
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  {backupCodes.map((code, index) => (
                    <div key={index} className="bg-white p-2 rounded border">
                      {code}
                    </div>
                  ))}
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadBackupCodes(backupCodes)}
              >
                Download Backup Codes
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}