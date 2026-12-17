import ContactContent from "@/components/ContactContent";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export default async function Contact() {
  const portfolio = await getPortfolioData();

  return <ContactContent contact={portfolio.contact} socials={portfolio.socials} />;
}
