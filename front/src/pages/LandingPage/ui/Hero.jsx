import { ROUTES } from "@app/routes";
import { BackgroundLines } from "@shared/components";
import { Avatar, AvatarImage, Button, Input } from "@shared/ui";
import { Link } from "react-router";

export const Hero = () => {
  return (
    <section className="flex h-full min-h-screen w-screen items-center justify-center py-32 bg-transparent">
      <BackgroundLines className="container relative flex w-full flex-col items-center justify-center px-4 md:h-full z-0">
        <h2 className="relative py-2 text-center font-sans text-5xl font-semibold tracking-tighter md:py-10 lg:text-8xl">
          Join USOF Community
        </h2>
        <p className="text-md text-muted-foreground mx-auto max-w-xl text-center lg:text-lg">
          Connect with developers, share knowledge, and get answers to your programming questions.
          Join thousands of developers building the future of technology together.
        </p>
        <div className="relative mt-10 flex w-full max-w-md items-center gap-3 rounded-full p-1">
          <Input
            className="bg-muted h-10 w-full rounded-xl border-none shadow-none ring-0 focus-visible:outline-none focus-visible:ring-0 active:outline-0 active:ring-0"
            placeholder="Enter your email"
          />
          <Button className="h-10 rounded-xl" asChild>
            <Link to={ROUTES.AUTH.REGISTER}>
              Join Community
            </Link>
          </Button>
        </div>
        <div className="mt-10 flex items-center gap-2">
          <span className="inline-flex items-center -space-x-2.5">
            {Array.from({ length: 6 }).map((_, index) => (
              <Avatar key={index} className="size-8">
                <AvatarImage
                  src={`/assets/avatar${index + 1}.jpg`}
                  alt="placeholder"
                />
              </Avatar>
            ))}
          </span>
          <p className="text-muted-foreground/80 tracking-tight">
            +1000 developers already coding together
          </p>
        </div>
      </BackgroundLines>
    </section>
  )
}
