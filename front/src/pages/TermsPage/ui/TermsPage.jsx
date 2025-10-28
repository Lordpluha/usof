import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui"
import { FileText, Scale, Shield } from "lucide-react"

export const TermsPage = () => {
  const sections = [
    {
      icon: <FileText className="h-6 w-6" />,
      title: "1. Terms of Use",
      content: [
        {
          subtitle: "1.1 Acceptance of Terms",
          text: "By accessing and using USOF, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to these terms, please do not use our service."
        },
        {
          subtitle: "1.2 Use License",
          text: "Permission is granted to temporarily access the materials on USOF for personal, non-commercial use only. This is the grant of a license, not a transfer of title."
        },
        {
          subtitle: "1.3 User Accounts",
          text: "You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account."
        }
      ]
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "2. User Conduct",
      content: [
        {
          subtitle: "2.1 Acceptable Use",
          text: "You agree to use USOF only for lawful purposes and in a way that does not infringe the rights of, restrict or inhibit anyone else's use and enjoyment of the platform."
        },
        {
          subtitle: "2.2 Prohibited Content",
          text: "You may not post content that is illegal, harmful, threatening, abusive, harassing, defamatory, vulgar, obscene, or otherwise objectionable. This includes spam, malware, or any content that violates intellectual property rights."
        },
        {
          subtitle: "2.3 Content Moderation",
          text: "We reserve the right to remove any content that violates these terms or that we find objectionable. Repeated violations may result in account suspension or termination."
        }
      ]
    },
    {
      icon: <Scale className="h-6 w-6" />,
      title: "3. Intellectual Property",
      content: [
        {
          subtitle: "3.1 Your Content",
          text: "You retain ownership of any intellectual property rights that you hold in the content you post. By posting content, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, and distribute your content on our platform."
        },
        {
          subtitle: "3.2 Platform Content",
          text: "The design, layout, and compilation of content on USOF are owned by us and protected by intellectual property laws. You may not reproduce, distribute, or create derivative works without our express permission."
        },
        {
          subtitle: "3.3 Code Sharing",
          text: "Code snippets shared on the platform may be subject to different licenses. Always respect the license terms of shared code and provide proper attribution."
        }
      ]
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "4. Privacy & Data",
      content: [
        {
          subtitle: "4.1 Data Collection",
          text: "We collect and process personal data as described in our Privacy Policy. By using USOF, you consent to such processing and warrant that all data provided by you is accurate."
        },
        {
          subtitle: "4.2 Data Security",
          text: "We implement appropriate technical and organizational measures to protect your personal data. However, no method of transmission over the Internet is 100% secure."
        },
        {
          subtitle: "4.3 Cookies",
          text: "We use cookies to improve your experience. You can control cookie settings through your browser, but disabling cookies may affect platform functionality."
        }
      ]
    },
    {
      icon: <FileText className="h-6 w-6" />,
      title: "5. Disclaimers & Limitations",
      content: [
        {
          subtitle: "5.1 Service Availability",
          text: "We strive to maintain service availability but do not guarantee uninterrupted access. We may suspend or terminate service for maintenance, updates, or other reasons."
        },
        {
          subtitle: "5.2 Content Accuracy",
          text: "User-generated content is provided 'as is' without warranties. We do not verify the accuracy, completeness, or usefulness of user content and are not responsible for any errors or omissions."
        },
        {
          subtitle: "5.3 Limitation of Liability",
          text: "To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the platform."
        }
      ]
    },
    {
      icon: <Scale className="h-6 w-6" />,
      title: "6. Changes to Terms",
      content: [
        {
          subtitle: "6.1 Modifications",
          text: "We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting to the platform."
        },
        {
          subtitle: "6.2 Notification",
          text: "We will make reasonable efforts to notify users of significant changes via email or platform notifications."
        },
        {
          subtitle: "6.3 Continued Use",
          text: "Your continued use of USOF after changes to these terms constitutes acceptance of the modified terms."
        }
      ]
    }
  ]

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
        <p className="text-lg text-muted-foreground">
          Last updated: {new Date().toLocaleDateString()}
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Please read these terms carefully before using our platform
        </p>
      </div>

      <Card className="mb-8 bg-primary/5 border-primary/20">
        <CardContent className="p-6">
          <p className="text-sm">
            <strong>Important Notice:</strong> These Terms of Service constitute a legally binding agreement between you and USOF. By using our platform, you agree to comply with and be bound by these terms. If you disagree with any part of these terms, you must not use our platform.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-8">
        {sections.map((section, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  {section.icon}
                </div>
                <CardTitle className="text-xl">{section.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {section.content.map((item, itemIndex) => (
                <div key={itemIndex}>
                  <h4 className="font-semibold mb-2">{item.subtitle}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-12 p-6 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">Contact Information</h3>
        <p className="text-sm text-muted-foreground">
          If you have any questions about these Terms of Service, please contact us at:
        </p>
        <p className="text-sm mt-2">
          <strong>Email:</strong> legal@usof.com
        </p>
        <p className="text-sm">
          <strong>Address:</strong> 123 Tech Street, San Francisco, CA 94102
        </p>
      </div>

      <div className="mt-8 text-center text-sm text-muted-foreground">
        <p>
          By using USOF, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
        </p>
      </div>
    </div>
  )
}
