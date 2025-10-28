import { cn } from "@shared/lib"
import { Button } from "@shared/ui"
import { CheckCircle } from "lucide-react"
import { Link } from "react-router"

export function SuccessMessage({ className, ...props }) {
  return (
    <div className={cn("flex flex-col gap-6 text-center", className)} {...props}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Password reset successful!</h1>
          <p className="text-muted-foreground text-balance">
            Your password has been successfully reset. You can now log in with your new password.
          </p>
        </div>
      </div>

      <Button asChild className="w-full">
        <Link to="/auth/login">
          Go to Login
        </Link>
      </Button>

      <div className="text-center">
        <p className="text-xs text-muted-foreground">
          For security reasons, you may need to log in on all your devices again.
        </p>
      </div>
    </div>
  )
}