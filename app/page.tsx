import HomeContent from "@/components/HomeContent";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const portfolio = await getPortfolioData();

  return (
    <HomeContent
      landing={portfolio.landing}
      links={portfolio.links}
      socials={portfolio.socials}
    />
  );
}
