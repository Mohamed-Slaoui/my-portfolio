import AboutContent from "@/components/AboutContent";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export default async function About() {
  const portfolio = await getPortfolioData();

  return <AboutContent about={portfolio.about} socials={portfolio.socials} />;
}
