import { useState } from 'react'
import { toast } from 'sonner'
import { useRequestPasswordReset } from '../hooks'
import { EmailForm } from './EmailForm'
import { OTPForm } from './OTPForm'
import { SuccessMessage } from './SuccessMessage'

const STEPS = {
  EMAIL: 'email',
  VERIFY: 'verify',
  SUCCESS: 'success'
}

export const ResetPasswordPage = () => {
  const [step, setStep] = useState(STEPS.EMAIL)
  const [email, setEmail] = useState('')

  const requestReset = useRequestPasswordReset()

  const handleEmailSuccess = (emailValue) => {
    setEmail(emailValue)
    setStep(STEPS.VERIFY)
    toast.success('Reset code sent to your email')
  }

  const handleVerifySuccess = () => {
    setStep(STEPS.SUCCESS)
    toast.success('Password reset successfully!')
  }

  const handleResendCode = async () => {
    if (!email) return

    try {
      await requestReset.mutateAsync(email)
      toast.success('Reset code sent again')
    } catch (error) {
      toast.error(error.message || 'Failed to resend code')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {step === STEPS.EMAIL && (
          <EmailForm onSuccess={handleEmailSuccess} />
        )}

        {step === STEPS.VERIFY && (
          <OTPForm
            email={email}
            onSuccess={handleVerifySuccess}
            onResend={handleResendCode}
          />
        )}

        {step === STEPS.SUCCESS && (
          <SuccessMessage />
        )}
      </div>
    </div>
  )
}
