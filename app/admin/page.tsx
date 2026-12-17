import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminIndexPage() {
  if (await isAuthenticated()) {
    redirect("/admin/manage/dashboard");
  }
  redirect("/admin/login");
}
