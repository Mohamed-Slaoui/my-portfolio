import ProjectsContent from "@/components/ProjectsContent";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const portfolio = await getPortfolioData();

  return <ProjectsContent projects={portfolio.projects} socials={portfolio.socials} />;
}
