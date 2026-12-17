import ProjectsManager from "@/components/admin/ProjectsManager";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Projects",
};

export default async function ProjectsEditorPage() {
  const portfolio = await getPortfolioData({ fresh: true });

  return <ProjectsManager initialData={portfolio} />;
}
