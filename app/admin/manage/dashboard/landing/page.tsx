import LandingForm from "@/components/admin/LandingForm";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Landing Page",
};

export default async function LandingEditorPage() {
  const portfolio = await getPortfolioData({ fresh: true });

  return <LandingForm initialData={portfolio} />;
}
