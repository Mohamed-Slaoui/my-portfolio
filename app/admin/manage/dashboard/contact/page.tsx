import ContactForm from "@/components/admin/ContactForm";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact",
};

export default async function ContactEditorPage() {
  const portfolio = await getPortfolioData({ fresh: true });

  return <ContactForm initialData={portfolio} />;
}
