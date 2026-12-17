import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { isAuthenticated } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Login",
};

export default async function AdminLoginPage() {
  if (await isAuthenticated()) {
    redirect("/admin/manage/dashboard");
  }

  return <LoginForm />;
}
