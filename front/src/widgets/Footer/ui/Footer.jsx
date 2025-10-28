import { ROUTES } from "@app/routes";
import { Logo, LogoImage, LogoText } from "@shared/components";
import { cn } from "@shared/lib";
import { NavLink } from "react-router";

export const Footer = ({
  logo = {
    src: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/block-1.svg",
    alt: "logo",
    title: "USOF",
    url: ROUTES.LANDING,
  },
  tagline = "Q&A platform for developers",
  menuItems = [
    {
      title: "Platform",
      links: [
        { text: "Home", url: ROUTES.LANDING },
        { text: "Posts", url: ROUTES.POSTS.INDEX },
        { text: "Categories", url: ROUTES.CATEGORIES.INDEX },
        { text: "Bookmarks", url: ROUTES.FAVORITES },
      ],
    },
    {
      title: "Account",
      links: [
        { text: "Sign In", url: ROUTES.AUTH.LOGIN },
        { text: "Sign Up", url: ROUTES.AUTH.REGISTER },
        { text: "My Profile", url: ROUTES.PROFILE },
      ],
    },
    {
      title: "Resources",
      links: [
        { text: "Help Center", url: ROUTES.RESOURCES.HELP },
        { text: "Contact Us", url: ROUTES.RESOURCES.CONTACT },
        { text: "System Status", url: ROUTES.RESOURCES.STATUS },
      ],
    },
    {
      title: "Create",
      links: [
        { text: "New Post", url: ROUTES.POSTS.NEW },
        { text: "New Category", url: ROUTES.CATEGORIES.NEW },
      ],
    },
  ],
  copyright = "© 2025 USOF. All rights reserved.",
  bottomLinks = [
    { text: "Terms of Service", url: ROUTES.RESOURCES.TERMS },
    { text: "Privacy Policy", url: ROUTES.RESOURCES.TERMS },
  ],
  className,
  ...props
}) => {
  return (
    <footer className={cn("py-8", className)} {...props}>
      <div className="container">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-6">
          <div className="col-span-2 mb-8 lg:mb-0">
            <div className="flex items-center gap-2 lg:justify-start">
              <Logo url={logo.url}>
                <LogoImage
                  src={logo.src}
                  alt={logo.alt}
                  title={logo.title}
                  className="h-10"
                />
                <LogoText className="text-xl">{logo.title}</LogoText>
              </Logo>
            </div>
            <p className="mt-4 font-bold">{tagline}</p>
          </div>
          {menuItems.map((section, sectionIdx) => (
            <div key={sectionIdx}>
              <h3 className="mb-4 font-bold">{section.title}</h3>
              <ul className="text-muted-foreground space-y-4">
                {section.links.map((link, linkIdx) => (
                  <li
                    key={linkIdx}
                    className="hover:text-primary font-medium"
                  >
                    <NavLink to={link.url}>{link.text}</NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="text-muted-foreground mt-24 flex flex-col justify-between gap-4 border-t pt-8 text-sm font-medium md:flex-row md:items-center">
          <p>{copyright}</p>
          <ul className="flex gap-4">
            {bottomLinks.map((link, linkIdx) => (
              <li key={linkIdx} className="hover:text-primary underline">
                <NavLink to={link.url}>{link.text}</NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div >
    </footer>
  );
};
