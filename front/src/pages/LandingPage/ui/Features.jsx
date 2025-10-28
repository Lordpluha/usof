import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@shared/ui"
import {
    BookOpen,
    Code2,
    MessageSquare,
    Trophy,
    Users,
    Zap
} from "lucide-react"

export const Features = () => {
  const features = [
    {
      icon: <MessageSquare className="h-10 w-10 text-blue-600" />,
      title: "Q&A Platform",
      description: "Ask questions, get answers from experienced developers, and help others grow.",
      badge: "Community"
    },
    {
      icon: <Code2 className="h-10 w-10 text-purple-600" />,
      title: "Code Sharing",
      description: "Share code snippets with syntax highlighting and markdown support for better collaboration.",
      badge: "Technical"
    },
    {
      icon: <BookOpen className="h-10 w-10 text-green-600" />,
      title: "Knowledge Base",
      description: "Browse categorized posts, save favorites, and build your personal knowledge library.",
      badge: "Learning"
    },
    {
      icon: <Trophy className="h-10 w-10 text-yellow-600" />,
      title: "Reputation System",
      description: "Earn reputation points by helping others and contributing quality content.",
      badge: "Gamification"
    },
    {
      icon: <Users className="h-10 w-10 text-red-600" />,
      title: "User Profiles",
      description: "Build your developer profile, showcase your expertise, and connect with peers.",
      badge: "Social"
    },
    {
      icon: <Zap className="h-10 w-10 text-orange-600" />,
      title: "Real-time Notifications",
      description: "Stay updated with instant notifications for comments, likes, and mentions.",
      badge: "Live Updates"
    }
  ]

  return (
    <section className="py-20 bg-muted/30">
      <div className="container px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            Everything You Need to Grow as a Developer
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A modern platform designed to help developers collaborate, learn, and succeed together
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  {feature.icon}
                  <Badge variant="secondary">{feature.badge}</Badge>
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
