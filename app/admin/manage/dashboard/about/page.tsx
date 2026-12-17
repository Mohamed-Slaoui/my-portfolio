import AboutForm from "@/components/admin/AboutForm";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Section",
};

export default async function AboutEditorPage() {
  const portfolio = await getPortfolioData({ fresh: true });

  return <AboutForm initialData={portfolio} />;
}
