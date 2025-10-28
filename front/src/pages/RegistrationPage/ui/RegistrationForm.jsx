import { ROUTES } from "@app/routes"
import { DevTool } from "@hookform/devtools"
import { cn } from "@shared/lib"
import { Button, Form, FormControl, FormField, FormItem, FormLabel, FormMessage, Input } from "@shared/ui"
import { Link } from "react-router"
import { useRegistrationForm } from '../hooks'

export const RegistrationForm = ({ className, ...etcFormProps }) => {
  const { onSubmit, form } = useRegistrationForm()

  return (
    <>
      <Form {...form}>
        <form className={cn("flex flex-col gap-6", className)} onSubmit={form.handleSubmit(onSubmit)} {...etcFormProps}>
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">Register your amazing account</h1>
            <p className="text-muted-foreground text-sm text-balance">
              Enter your email, login and password to start conversations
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
                      <Input type="email" required {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-3">
              <FormField
                control={form.control}
                name="login"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Login</FormLabel>
                    <FormControl>
                      <Input type="text" required {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-3">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center">
                      <FormLabel>Password</FormLabel>
                      <a href="#" className="ml-auto text-sm underline-offset-4 hover:underline">
                        Forgot your password?
                      </a>
                    </div>
                    <FormControl>
                      <Input type="password" required {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full" isLoading={form.formState.isSubmitting}>
              Register
            </Button>
            <div
              className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
              <span className="bg-background text-muted-foreground relative z-10 px-2">
                Or continue with
              </span>
            </div>
            <Button variant="outline" className="w-full" asChild>
              <a href={`${import.meta.env.VITE_API_URL}/auth/google`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                  <path
                    d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                    fill="currentColor"
                  />
                </svg>
                Sign up with Google
              </a>
            </Button>
          </div>
          <p className="text-center text-sm">
            Already have an account?{" "}
            <Link to={ROUTES.AUTH.LOGIN} className="underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </form>
      </Form>

      <DevTool control={form.control} />
    </>
  )
}
