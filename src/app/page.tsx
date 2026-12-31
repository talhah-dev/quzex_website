import connectToDatabase from "@/lib/dbConnect";
import ClientLogoModel from "@/models/ClientLogo";
import { buildPageMetadata } from "@/lib/seo";
import HomePageContent from "@/components/Home/HomePageContent";
import { getPortfolioCardsServer } from "@/lib/server/portfolio";
import { getTestimonialsServer } from "@/lib/server/testimonials";

export const metadata = buildPageMetadata({
  title: "Quzex | Website Development Agency in Pakistan",
  description:
    "Quzex is a professional website development agency in Pakistan — we build modern business websites, redesign outdated sites, and deliver digital solutions focused on speed, clarity, and growth.",
  path: "/",
  keywords: [
    "quzex",
    "website development agency",
    "website development agency in Pakistan",
    "web development company Karachi",
    "web development company Lahore",
    "web design Pakistan",
    "business website development",
    "custom website development",
    "website redesign services",
    "hire web developer Pakistan",
    "remote web development agency",
  ],
});

type HomeProps = {
  searchParams: Promise<{
    category?: string;
  }>;
};

async function clientLogos() {
  await connectToDatabase();
  const logos = await ClientLogoModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 })
    .select("name src").limit(10).lean();
  return logos.map(({ name, src }) => ({ name, src }));
}

export default async function Home({ searchParams }: HomeProps) {
  const { category } = await searchParams;
  const [initialReviews, initialPortfolio, logos] = await Promise.all([
    getTestimonialsServer(6),
    getPortfolioCardsServer(),
    clientLogos().catch(() => []),
  ]);

  return (
    <HomePageContent
      logos={logos}
      selectedCategory={category}
      initialReviews={initialReviews}
      initialPortfolio={initialPortfolio}
    />
  );
}
