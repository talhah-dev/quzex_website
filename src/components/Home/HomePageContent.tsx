import Wrapper from "@/app/Wrapper";
import HowWeWork from "@/components/About/HowWeWork";
import CTA from "@/components/Global/CTA";
import AboutSection from "@/components/Home/AboutSection";
import Faq from "@/components/Home/Faq";
import HeroSection from "@/components/Home/HeroSection";
import PortfolioSection from "@/components/Home/PortfolioSection";
import SuccessInNumbers from "@/components/Home/SuccessInNumbers";
import Testimonials from "@/components/Home/Testimonials";
import TrustedMarquee from "@/components/Home/TrustedMarquee";
import type { PortfolioCardRecord, TestimonialRecord } from "@/types";

type HomePageContentProps = {
  logos: { name: string; src: string }[];
  selectedCategory?: string;
  initialReviews?: TestimonialRecord[];
  initialPortfolio?: PortfolioCardRecord[];
};

export default function HomePageContent({
  selectedCategory,
  logos,
  initialReviews = [],
  initialPortfolio = [],
}: HomePageContentProps) {
  return (
    <div>
      <Wrapper>
        <HeroSection />
        <div className="bg-[#f7f9f2]">
          <TrustedMarquee logos={logos} />
          <AboutSection />
          <PortfolioSection selectedCategory={selectedCategory} initialCards={initialPortfolio} />
          <SuccessInNumbers />
          <HowWeWork />
          <div className="py-2 md:py-5"></div>
          <div className="py-2 md:py-4"></div>
          <Testimonials maxItems={6} initialReviews={initialReviews} />
          <Faq />
          <CTA />
          <div className="py-4 md:py-10"></div>
        </div>
      </Wrapper>
    </div>
  );
}
