import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cloud,
  Database,
  FolderKanban,
  Home,
  ImageIcon,
  Mail,
  User,
} from "lucide-react";
import { Card, PageHeader } from "@/components/admin/ui";
import { getPortfolioData, getStorageStatus } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Overview",
};

export default async function DashboardOverviewPage() {
  const [portfolio, storage] = await Promise.all([
    getPortfolioData({ fresh: true }),
    Promise.resolve(getStorageStatus()),
  ]);

  const currentProjects = portfolio.projects.filter((project) => project.current).length;
  const totalImages = portfolio.projects.reduce((sum, project) => sum + project.images.length, 0);
  const skillCount = portfolio.about.skills.reduce((sum, group) => sum + group.items.length, 0);

  const stats = [
    { label: "Total Projects", value: portfolio.projects.length },
    { label: "Currently Working", value: currentProjects },
    { label: "Uploaded Screenshots", value: totalImages },
    { label: "Skills & Tools", value: skillCount },
  ];

  const sections = [
    {
      title: "Landing Page",
      description: "Name, role, tagline and profile photo shown on the home page.",
      href: "/admin/manage/dashboard/landing",
      icon: Home,
      meta: portfolio.landing.name,
    },
    {
      title: "About Section",
      description: "Intro, bio, skill groups and education timeline.",
      href: "/admin/manage/dashboard/about",
      icon: User,
      meta: `${portfolio.about.skills.length} skill groups · ${portfolio.about.education.length} education entries`,
    },
    {
      title: "Projects",
      description: "Add, edit, reorder or delete projects and upload screenshots.",
      href: "/admin/manage/dashboard/projects",
      icon: FolderKanban,
      meta: `${portfolio.projects.length} projects · ${currentProjects} ongoing`,
    },
    {
      title: "Contact",
      description: "Contact details, intro text and social links.",
      href: "/admin/manage/dashboard/contact",
      icon: Mail,
      meta: `${portfolio.socials.length} social links`,
    },
  ];

  const updatedLabel = portfolio.updatedAt
    ? new Date(portfolio.updatedAt).toLocaleString()
    : "Using default data from constants/data.tsx";

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Dashboard"
        description="Manage all the content displayed on your portfolio. Changes go live instantly — no redeploy needed."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <p className="font-montserrat text-xs uppercase tracking-wider text-neutral-500">
              {stat.label}
            </p>
            <p className="mt-2 font-montserrat text-3xl font-bold text-white">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Link
              key={section.href}
              href={section.href}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.06]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                  <Icon size={18} />
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-neutral-500 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                />
              </div>
              <h2 className="mt-4 font-montserrat text-lg font-semibold text-white">
                {section.title}
              </h2>
              <p className="mt-1.5 font-montserrat text-sm text-neutral-400">
                {section.description}
              </p>
              <p className="mt-4 font-montserrat text-xs text-neutral-500">{section.meta}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <h2 className="font-montserrat text-base font-semibold text-white">Storage</h2>
          <p className="mt-1 font-montserrat text-sm text-neutral-400">
            Where your portfolio data and uploaded images are stored.
          </p>

          <div className="mt-5 space-y-3 font-montserrat text-sm">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
              <span className="flex items-center gap-2.5 text-neutral-300">
                <Database size={16} />
                Data store
              </span>
              <span className="text-right text-xs sm:text-sm">
                {storage.dataBackend === "global-config" ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 size={14} /> Global Config
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-amber-300">
                    <AlertTriangle size={14} /> Local file (dev fallback)
                  </span>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
              <span className="flex items-center gap-2.5 text-neutral-300">
                <ImageIcon size={16} />
                Image storage
              </span>
              <span className="text-right text-xs sm:text-sm">
                {storage.blobBackend === "vercel-blob" ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 size={14} /> Vercel Blob
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-amber-300">
                    <AlertTriangle size={14} /> Local uploads (dev fallback)
                  </span>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
              <span className="flex items-center gap-2.5 text-neutral-300">
                <Cloud size={16} />
                Saving changes
              </span>
              <span
                className={
                  storage.canSave
                    ? "inline-flex items-center gap-1.5 text-emerald-300"
                    : "inline-flex items-center gap-1.5 text-red-300"
                }
              >
                {storage.canSave ? (
                  <>
                    <CheckCircle2 size={14} /> Ready
                  </>
                ) : (
                  <>
                    <AlertTriangle size={14} /> Needs configuration
                  </>
                )}
              </span>
            </div>
          </div>

          {storage.warnings.length > 0 && (
            <ul className="mt-4 space-y-1.5 font-montserrat text-xs leading-relaxed text-neutral-500">
              {storage.warnings.map((warning) => (
                <li key={warning}>• {warning}</li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="font-montserrat text-base font-semibold text-white">Last Updated</h2>
          <p className="mt-2 font-montserrat text-sm text-neutral-300">{updatedLabel}</p>
          <p className="mt-4 font-montserrat text-xs leading-relaxed text-neutral-500">
            Data is persisted to the Vercel Global Config store (key{" "}
            <code className="rounded bg-white/10 px-1 py-0.5 text-neutral-300">portfolio</code>) when
            configured, otherwise to{" "}
            <code className="rounded bg-white/10 px-1 py-0.5 text-neutral-300">
              .data/portfolio.json
            </code>{" "}
            during local development.
          </p>
        </Card>
      </div>
    </div>
  );
}
