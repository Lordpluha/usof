import { ROUTES } from "@app/routes"
import { Button } from "@shared/ui"
import { ArrowRight, Github } from "lucide-react"
import { Link } from "react-router"

export const CTA = () => {
  return (
    <section className="py-20 text-grey">
      <div className="container px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Join the Community?
          </h2>
          <p className="text-xl mb-8">
            Start collaborating with thousands of developers today. Share knowledge, solve problems, and grow your skills.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" asChild>
              <Link to={ROUTES.AUTH.REGISTER}>
                Get Started Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-12 pt-12 border-t border-white/20">
            <p className="text-sm  mb-4">Trusted by developers worldwide</p>
            <div className="flex items-center justify-center gap-8 flex-wrap">
              <div className="flex items-center gap-2">
                <Github className="h-5 w-5" />
                <span className="font-semibold">Open Source</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🔒</span>
                <span className="font-semibold">Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">⚡</span>
                <span className="font-semibold">Fast</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🌍</span>
                <span className="font-semibold">Global</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
