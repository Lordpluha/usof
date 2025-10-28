import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    Button,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Input
} from "@shared/ui"
import { Book, HelpCircle, MessageSquare, Search } from "lucide-react"
import { useState } from "react"

export const HelpCenterPage = () => {
  const [searchQuery, setSearchQuery] = useState("")

  const faqs = [
    {
      category: "Getting Started",
      icon: <Book className="h-5 w-5" />,
      questions: [
        {
          question: "How do I create an account?",
          answer: "Click the 'Sign Up' button in the header, fill in your email, username, and password. You can also sign up using your Google account for faster registration."
        },
        {
          question: "How do I create my first post?",
          answer: "After logging in, navigate to Posts → Create new post. You can use our Markdown editor to format your content, add code snippets, and organize your thoughts."
        },
        {
          question: "What is the reputation system?",
          answer: "Your reputation increases when other users upvote your posts and comments. It's a measure of your contributions to the community and helps establish your expertise."
        }
      ]
    },
    {
      category: "Features",
      icon: <MessageSquare className="h-5 w-5" />,
      questions: [
        {
          question: "How do favorites work?",
          answer: "Click the bookmark icon on any post to save it to your favorites. You can access all your saved posts from Posts → My Favorites in the navigation menu."
        },
        {
          question: "Can I edit my posts and comments?",
          answer: "Yes! You can edit your own posts and comments at any time. Just click the edit icon on your content. Changes are saved immediately."
        },
        {
          question: "How do notifications work?",
          answer: "You'll receive notifications when someone comments on your post, likes your content, or mentions you. Check the bell icon in the header to see your notifications."
        },
        {
          question: "What is the MDX editor?",
          answer: "Our MDX editor supports Markdown formatting, allowing you to create rich content with headers, lists, code blocks, links, and more. It's perfect for technical writing and sharing code."
        }
      ]
    },
    {
      category: "Community Guidelines",
      icon: <HelpCircle className="h-5 w-5" />,
      questions: [
        {
          question: "What kind of content can I post?",
          answer: "You can post questions, tutorials, discussions, and share knowledge about programming and technology. Keep content relevant, respectful, and helpful to others."
        },
        {
          question: "How should I format code in posts?",
          answer: "Use the code block feature in the MDX editor. Wrap inline code with backticks ` and use triple backticks for multi-line code blocks with syntax highlighting."
        },
        {
          question: "Can I delete my account?",
          answer: "Yes, you can delete your account from your profile settings. Note that this action is permanent and will remove all your posts and comments."
        }
      ]
    }
  ]

  const filteredFaqs = faqs.map(category => ({
    ...category,
    questions: category.questions.filter(
      q => q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
           q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0)

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Help Center</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Find answers to common questions and learn how to get the most out of USOF
        </p>

        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search for help..."
            className="pl-10 h-12"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredFaqs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No results found for "{searchQuery}"</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setSearchQuery("")}
            >
              Clear Search
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {filteredFaqs.map((category, catIndex) => (
            <Card key={catIndex}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {category.icon}
                  {category.category}
                </CardTitle>
                <CardDescription>
                  {category.questions.length} question{category.questions.length !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {category.questions.map((faq, qIndex) => (
                    <AccordionItem key={qIndex} value={`item-${catIndex}-${qIndex}`}>
                      <AccordionTrigger className="text-left">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-12 bg-muted/50">
        <CardContent className="p-8 text-center">
          <h3 className="text-xl font-semibold mb-2">Still have questions?</h3>
          <p className="text-muted-foreground mb-4">
            Can't find what you're looking for? Contact our support team.
          </p>
          <Button>Contact Support</Button>
        </CardContent>
      </Card>
    </div>
  )
}
