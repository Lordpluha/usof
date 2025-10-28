import { ROUTES } from "@app/routes";
import { NotificationDropdown } from '@entities/Notification';
import { useAuth, useLogout } from '@features/Auth';

import { getUserAvatarUrl } from '@shared/lib';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    Avatar,
    AvatarFallback,
    AvatarImage,
    Button,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@shared/ui";
import { Book, Bookmark, LogOut, Menu, Sunset, Trees, User, Zap } from "lucide-react";
import { NavLink } from "react-router";

export const Header = ({
  logo = {
    url: "/",
    src: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/logos/shadcnblockscom-icon.svg",
    alt: "logo",
    title: "USOF",
  },
  menu = [
    { title: "Home", url: ROUTES.LANDING },
    {
      title: "Posts",
      url: "#",
      items: [
        {
          title: "Feed",
          description: "The latest industry news, updates, and info",
          icon: <Book className="size-5 shrink-0" />,
          url: ROUTES.POSTS.INDEX,
        },
        {
          title: "My Favorites",
          description: "Posts you've saved for later",
          icon: <Bookmark className="size-5 shrink-0" />,
          url: ROUTES.FAVORITES,
        },
        {
          title: "Create new post",
          description: "Our mission is to innovate and empower the world",
          icon: <Trees className="size-5 shrink-0" />,
          url: ROUTES.POSTS.NEW,
        }
      ],
    },
    {
      title: "Categories",
      url: ROUTES.CATEGORIES.INDEX,
      items: [
        {
          title: "All categories",
          description: "Browse all categories and discover topics",
          icon: <Sunset className="size-5 shrink-0" />,
          url: ROUTES.CATEGORIES.INDEX,
        },
        {
          title: "Create category",
          description: "Create a new category for organizing posts",
          icon: <Zap className="size-5 shrink-0" />,
          url: ROUTES.CATEGORIES.NEW,
        },
      ],
    },
    {
      title: "Resources",
      url: "#",
      items: [
        {
          title: "Help Center",
          description: "Get all the answers you need right here",
          icon: <Zap className="size-5 shrink-0" />,
          url: ROUTES.RESOURCES.HELP,
        },
        {
          title: "Contact Us",
          description: "We are here to help you with any questions you have",
          icon: <Sunset className="size-5 shrink-0" />,
          url: ROUTES.RESOURCES.CONTACT,
        },
        {
          title: "Status",
          description: "Check the current status of our services and APIs",
          icon: <Trees className="size-5 shrink-0" />,
          url: ROUTES.RESOURCES.STATUS,
        },
        {
          title: "Terms of Service",
          description: "Our terms and conditions for using our services",
          icon: <Book className="size-5 shrink-0" />,
          url: ROUTES.RESOURCES.TERMS,
        },
      ],
    }
  ],
  auth = {
    login: { title: "Sign in", url: ROUTES.AUTH.LOGIN },
    signup: { title: "Sign up", url: ROUTES.AUTH.REGISTER },
  },
}) => {
  const { isAuthenticated, user } = useAuth();
  const { logout } = useLogout();

  // Временный лог для отладки
  console.log('Header auth state:', { isAuthenticated, user, hasUser: !!user });

  const userInitials = user?.login?.slice(0, 2).toUpperCase();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="py-4">
      <div className="container">
        {/* Desktop Menu */}
        <nav className="hidden justify-between lg:flex">
          <div className="flex items-center gap-6">
            {/* Logo */}
            <NavLink to={logo.url} className="flex items-center gap-2">
              <img
                src={logo.src}
                className="max-h-8 dark:invert"
                alt={logo.alt}
              />
              <span className="text-lg font-semibold tracking-tighter">
                {logo.title}
              </span>
            </NavLink>
            <div className="flex items-center">
              <NavigationMenu>
                <NavigationMenuList>
                  {menu.map((item) => renderMenuItem(item))}
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          </div>
          {isAuthenticated
            ? <div className="flex items-center gap-2">
                <NotificationDropdown />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-10 w-10 p-0">
                      <Avatar>
                        <AvatarImage src={getUserAvatarUrl(user)} alt={user?.login} />
                        <AvatarFallback>{userInitials}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <NavLink to={ROUTES.PROFILE} className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Profile
                      </NavLink>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-red-600"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            : <div className="flex gap-2">
              <Button asChild variant="outline" size="sm">
                <NavLink to={auth.login.url}>{auth.login.title}</NavLink>
              </Button>
              <Button asChild size="sm">
                <NavLink to={auth.signup.url}>{auth.signup.title}</NavLink>
              </Button>
            </div>}
        </nav>

        {/* Mobile Menu */}
        <div className="block lg:hidden">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <NavLink to={logo.url} className="flex items-center gap-2">
              <img
                src={logo.src}
                className="max-h-8 dark:invert"
                alt={logo.alt}
              />
            </NavLink>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>
                    <NavLink to={logo.url} className="flex items-center gap-2">
                      <img
                        src={logo.src}
                        className="max-h-8 dark:invert"
                        alt={logo.alt}
                      />
                    </NavLink>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-6 p-4">
                  <Accordion
                    type="single"
                    collapsible
                    className="flex w-full flex-col gap-4"
                  >
                    {menu.map((item) => renderMobileMenuItem(item))}
                  </Accordion>

                  {isAuthenticated
                    ? <div className="flex flex-col gap-3">
                        <div className="mb-2">
                          <NotificationDropdown />
                        </div>
                        <NavLink to={ROUTES.PROFILE} className="flex items-center gap-2">
                          <Avatar>
                            <AvatarImage src={getUserAvatarUrl(user)} alt={user?.login} />
                            <AvatarFallback>{userInitials}</AvatarFallback>
                          </Avatar>
                          <span>{user?.login}</span>
                        </NavLink>
                        <Button
                          onClick={handleLogout}
                          variant="outline"
                          className="flex items-center gap-2"
                        >
                          <LogOut className="h-4 w-4" />
                          Logout
                        </Button>
                      </div>
                    : <div className="flex flex-col gap-3">
                      <Button asChild variant="outline">
                        <NavLink to={auth.login.url}>{auth.login.title}</NavLink>
                      </Button>
                      <Button asChild>
                        <NavLink to={auth.signup.url}>{auth.signup.title}</NavLink>
                      </Button>
                    </div>}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

const renderMenuItem = (item) => {
  if (item.items) {
    return (
      <NavigationMenuItem key={item.title}>
        <NavigationMenuTrigger>{item.title}</NavigationMenuTrigger>
        <NavigationMenuContent className="bg-popover text-popover-foreground">
          {item.items.map((subItem) => (
            <NavigationMenuLink asChild key={subItem.title} className="w-80">
              <SubMenuLink item={subItem} />
            </NavigationMenuLink>
          ))}
        </NavigationMenuContent>
      </NavigationMenuItem>
    );
  }

  return (
    <NavigationMenuItem key={item.title}>
      <NavigationMenuLink
        href={item.url}
        className="bg-background hover:bg-muted hover:text-accent-foreground group inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors"
      >
        {item.title}
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
};

const renderMobileMenuItem = (item) => {
  if (item.items) {
    return (
      <AccordionItem key={item.title} value={item.title} className="border-b-0">
        <AccordionTrigger className="text-md py-0 font-semibold hover:no-underline">
          {item.title}
        </AccordionTrigger>
        <AccordionContent className="mt-2">
          {item.items.map((subItem) => (
            <SubMenuLink key={subItem.title} item={subItem} />
          ))}
        </AccordionContent>
      </AccordionItem>
    );
  }

  return (
    <NavLink key={item.title} to={item.url} className="text-md font-semibold">
      {item.title}
    </NavLink>
  );
};

const SubMenuLink = ({ item }) => {
  return (
    <NavLink
      className="hover:bg-muted hover:text-accent-foreground flex min-w-80 select-none flex-row gap-4 rounded-md p-3 leading-none no-underline outline-none transition-colors"
      to={item.url}
    >
      <div className="text-foreground">{item.icon}</div>
      <div>
        <div className="text-sm font-semibold">{item.title}</div>
        {item.description && (
          <p className="text-muted-foreground text-sm leading-snug">
            {item.description}
          </p>
        )}
      </div>
    </NavLink>
  );
};
