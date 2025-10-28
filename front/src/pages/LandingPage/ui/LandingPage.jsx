import { Banner } from "./Banner";
import { CTA } from "./CTA";
import { Features } from "./Features";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { Testimonials } from "./Testimonials";

export const LandingPage = () => {
  return (
    <>
      <Banner />
      <Hero />
      <Features />
      <HowItWorks />
      {/* <About /> */}
      <Testimonials />
      <CTA />
    </>
  );
}