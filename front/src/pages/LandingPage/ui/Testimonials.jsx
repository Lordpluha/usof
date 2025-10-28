import { Avatar, AvatarFallback, AvatarImage } from "@shared/ui";

const Testimonials = ({
  quote = "I built USOF because I believe knowledge should flow freely between developers. Too often, brilliant solutions get lost in closed forums or scattered across the web. We needed a platform where every question finds an answer, every problem sparks collaboration, and every developer—regardless of experience—has a voice. This isn't just another Q&A site; it's a movement to democratize knowledge and empower the next generation of innovators. Together, we're not just writing code—we're building the future.",
  author = {
    name: "Vladyslav Tesliuk",
    role: "CEO of USOF.com",
    avatar: {
      src: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/avatar-1.webp",
      alt: "Vladyslav Tesliuk",
    },
  },
}) => {
  return (
    <section className="py-32">
      <div className="container">
        <div className="flex flex-col items-center text-center">
          <p className="mb-16 max-w-4xl px-8 font-medium lg:text-3xl">
            &ldquo;{quote}&rdquo;
          </p>
          <div className="flex items-center gap-2 md:gap-4">
            <Avatar className="size-12 md:size-16">
              <AvatarImage src={author.avatar.src} alt={author.avatar.alt} />
              <AvatarFallback>{author.name}</AvatarFallback>
            </Avatar>
            <div className="text-left">
              <p className="text-sm font-medium md:text-base">{author.name}</p>
              <p className="text-muted-foreground text-sm md:text-base">
                {author.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export { Testimonials };
