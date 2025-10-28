import { ROUTES } from "@app/routes"
import { Button } from "@shared/ui"
import { ArrowRight, Edit, Search, Share2, Star } from "lucide-react"
import { Link } from "react-router"

export const HowItWorks = () => {
  const steps = [
    {
      icon: <Search className="h-8 w-8" />,
      title: "Browse & Discover",
      description: "Explore thousands of posts, filter by categories, and find exactly what you're looking for."
    },
    {
      icon: <Edit className="h-8 w-8" />,
      title: "Ask & Answer",
      description: "Post your questions with rich markdown formatting or help others by sharing your knowledge."
    },
    {
      icon: <Share2 className="h-8 w-8" />,
      title: "Collaborate",
      description: "Comment on posts, upvote quality content, and engage in meaningful discussions."
    },
    {
      icon: <Star className="h-8 w-8" />,
      title: "Grow Together",
      description: "Build your reputation, save favorites, and become a valued member of the community."
    }
  ]

  return (
    <section className="py-20">
      <div className="container px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            How USOF Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Four simple steps to start your journey in our developer community
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center relative">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
                {step.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
              {index < steps.length - 1 && (
                <ArrowRight className="hidden lg:block absolute right-0 top-8 h-6 w-6 text-muted-foreground" />
              )}
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button size="lg" asChild>
            <Link to={ROUTES.AUTH.REGISTER}>
              Get Started Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
