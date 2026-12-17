import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { isAuthenticated } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Admin",
  },
};

export default async function ManageLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAuthenticated())) {
    redirect("/admin/login");
  }

  return <AdminShell>{children}</AdminShell>;
}
