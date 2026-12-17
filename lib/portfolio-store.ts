import { promises as fs } from "node:fs";
import path from "node:path";
import { get } from "@vercel/global-config";
import {
  defaultAbout,
  defaultContact,
  defaultLanding,
  defaultPortfolioData,
  defaultSocials,
} from "@/constants/data";
import type {
  AboutData,
  ContactData,
  EducationItem,
  LandingData,
  PortfolioData,
  PortfolioInput,
  Project,
  ProjectImage,
  SkillGroup,
  SocialLink,
} from "@/types/portfolio";

const STORAGE_KEY = "portfolio";
const LOCAL_FILE = path.join(process.cwd(), ".data", "portfolio.json");

type Dict = Record<string, unknown>;

function isRecord(value: unknown): value is Dict {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown, fallback = "", maxLength = 5000): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maxLength);
}

function bool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function sanitizeSkills(value: unknown, fallback: SkillGroup[]): SkillGroup[] {
  if (!Array.isArray(value)) return fallback.map((g) => ({ ...g, items: [...g.items] }));
  return value
    .filter(isRecord)
    .map((group) => ({
      label: str(group.label, "", 120),
      items: Array.isArray(group.items)
        ? group.items
            .map((item) => str(item, "", 100))
            .filter(Boolean)
        : [],
    }))
    .filter((group) => group.label.length > 0 || group.items.length > 0)
    .slice(0, 40);
}

function sanitizeEducation(value: unknown, fallback: EducationItem[]): EducationItem[] {
  if (!Array.isArray(value)) return fallback.map((item) => ({ ...item }));
  return value
    .filter(isRecord)
    .map((item) => ({
      degree: str(item.degree, "", 200),
      school: str(item.school, "", 200),
      period: str(item.period, "", 100),
    }))
    .filter((item) => item.degree.length > 0)
    .slice(0, 40);
}

function sanitizeImages(value: unknown): ProjectImage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((image) => ({
      src: str(image.src, "", 2048),
      type: image.type === "mobile" ? ("mobile" as const) : ("desktop" as const),
    }))
    .filter((image) => image.src.length > 0)
    .slice(0, 30);
}

function sanitizeProjects(value: unknown, fallback: Project[]): Project[] {
  if (!Array.isArray(value)) return fallback.map((project) => ({ ...project, images: [...project.images] }));

  const usedIds = new Set<number>();
  let maxId = 0;
  for (const item of value) {
    if (isRecord(item) && typeof item.id === "number" && Number.isFinite(item.id)) {
      maxId = Math.max(maxId, Math.floor(item.id));
    }
  }

  return value
    .filter(isRecord)
    .map((item) => {
      let id = typeof item.id === "number" && Number.isFinite(item.id) ? Math.floor(item.id) : 0;
      if (!id || usedIds.has(id)) {
        maxId += 1;
        id = maxId;
      }
      usedIds.add(id);

      const link = str(item.link, "", 2048);
      const title = str(item.title, "", 160);
      const subtitle = str(item.subtitle, "", 200);

      return {
        id,
        title,
        subtitle,
        projectName: str(item.projectName, "", 200),
        description: str(item.description, "", 6000),
        ...(link ? { link } : {}),
        images: sanitizeImages(item.images),
        current: bool(item.current, title.toLowerCase().includes("present")),
      };
    })
    .filter((project) => project.projectName.length > 0)
    .slice(0, 100);
}

function sanitizeSocials(value: unknown, fallback: SocialLink[]): SocialLink[] {
  if (!Array.isArray(value)) return fallback.map((social) => ({ ...social }));
  return value
    .filter(isRecord)
    .map((social) => ({
      name: str(social.name, "", 80),
      href: str(social.href, "", 2048),
    }))
    .filter((social) => social.name.length > 0 && social.href.length > 0)
    .slice(0, 30);
}

/** Validate and clean data coming from the dashboard / API. */
export function sanitizePortfolioInput(raw: unknown): PortfolioInput {
  const obj = isRecord(raw) ? raw : {};
  const landingIn = isRecord(obj.landing) ? obj.landing : {};
  const aboutIn = isRecord(obj.about) ? obj.about : {};
  const contactIn = isRecord(obj.contact) ? obj.contact : {};

  const landing: LandingData = {
    name: str(landingIn.name, defaultLanding.name, 120),
    role: str(landingIn.role, defaultLanding.role, 160),
    tagline: str(landingIn.tagline, defaultLanding.tagline, 600),
    profileImage: str(landingIn.profileImage, defaultLanding.profileImage, 2048),
  };

  const about: AboutData = {
    intro: str(aboutIn.intro, defaultAbout.intro, 200),
    highlight: str(aboutIn.highlight, defaultAbout.highlight, 200),
    bio: str(aboutIn.bio, defaultAbout.bio, 6000),
    skills: sanitizeSkills(aboutIn.skills, defaultAbout.skills),
    education: sanitizeEducation(aboutIn.education, defaultAbout.education),
  };

  const contact: ContactData = {
    subtitle: str(contactIn.subtitle, defaultContact.subtitle, 600),
    description: str(contactIn.description, defaultContact.description, 600),
    email: str(contactIn.email, defaultContact.email, 200),
    phone: str(contactIn.phone, defaultContact.phone, 60),
    location: str(contactIn.location, defaultContact.location, 120),
  };

  return {
    landing,
    about,
    projects: sanitizeProjects(obj.projects, defaultPortfolioData.projects),
    contact,
    socials: sanitizeSocials(obj.socials, defaultSocials),
    links: defaultPortfolioData.links.map((link) => ({ ...link })),
  };
}

/** Merge stored (possibly partial/old) data with defaults. */
function normalizeStored(raw: unknown): PortfolioData {
  const obj = isRecord(raw) ? raw : {};
  const aboutIn = isRecord(obj.about) ? obj.about : {};

  const merged = sanitizePortfolioInput({
    landing: { ...defaultLanding, ...(isRecord(obj.landing) ? obj.landing : {}) },
    about: {
      ...defaultAbout,
      ...aboutIn,
      skills: Array.isArray(aboutIn.skills) ? aboutIn.skills : defaultAbout.skills,
      education: Array.isArray(aboutIn.education) ? aboutIn.education : defaultAbout.education,
    },
    contact: { ...defaultContact, ...(isRecord(obj.contact) ? obj.contact : {}) },
    socials: Array.isArray(obj.socials) ? obj.socials : defaultSocials,
    projects: Array.isArray(obj.projects) ? obj.projects : defaultPortfolioData.projects,
  });

  return {
    ...merged,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : "",
  };
}

function defaultData(): PortfolioData {
  return JSON.parse(JSON.stringify({ ...defaultPortfolioData, updatedAt: "" })) as PortfolioData;
}

/** Extract the Global Config ID from `GLOBAL_CONFIG` or an explicit env var. */
export function getGlobalConfigId(): string | null {
  if (process.env.GLOBAL_CONFIG_ID) return process.env.GLOBAL_CONFIG_ID;
  const connection = process.env.GLOBAL_CONFIG;
  if (!connection) return null;
  try {
    if (connection.startsWith("http")) {
      const url = new URL(connection);
      return url.pathname.split("/").filter(Boolean)[0] ?? null;
    }
    const match = connection.match(/id=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

export function getVercelApiToken(): string | undefined {
  return process.env.VERCEL_API_TOKEN || process.env.VERCEL_ACCESS_TOKEN || process.env.VERCEL_TOKEN;
}

export function isGlobalConfigEnabled(): boolean {
  return Boolean(process.env.GLOBAL_CONFIG);
}

export function isVercelBlobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export interface StorageStatus {
  dataBackend: "global-config" | "local";
  blobBackend: "vercel-blob" | "local";
  canSave: boolean;
  configId: string | null;
  warnings: string[];
}

export function getStorageStatus(): StorageStatus {
  const globalConfig = isGlobalConfigEnabled();
  const blob = isVercelBlobEnabled();
  const configId = getGlobalConfigId();
  const token = getVercelApiToken();
  const warnings: string[] = [];

  if (globalConfig && !token) {
    warnings.push(
      "GLOBAL_CONFIG is set but VERCEL_API_TOKEN is missing. Saving to the Global Config will fail until a Vercel access token is added."
    );
  }
  if (globalConfig && !configId) {
    warnings.push("Could not read the Global Config ID from GLOBAL_CONFIG. Set GLOBAL_CONFIG_ID explicitly.");
  }
  if (!globalConfig) {
    warnings.push("GLOBAL_CONFIG is not set — using local file storage (.data/portfolio.json).");
  }
  if (!blob) {
    warnings.push("BLOB_READ_WRITE_TOKEN is not set — uploads are saved to public/uploads (local only).");
  }

  return {
    dataBackend: globalConfig ? "global-config" : "local",
    blobBackend: blob ? "vercel-blob" : "local",
    canSave: !globalConfig || Boolean(token && configId),
    configId,
    warnings,
  };
}

export async function getPortfolioData(options?: { fresh?: boolean }): Promise<PortfolioData> {
  if (isGlobalConfigEnabled()) {
    try {
      const raw = await get<unknown>(
        STORAGE_KEY,
        options?.fresh ? { consistentRead: true } : undefined
      );
      if (raw !== undefined && raw !== null) {
        return normalizeStored(raw);
      }
      // Config store is connected but empty — seed with the defaults from constants/data.tsx
      return defaultData();
    } catch (error) {
      console.error("[portfolio-store] Failed to read from Global Config:", error);
    }
  }

  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    return normalizeStored(JSON.parse(raw));
  } catch {
    return defaultData();
  }
}

export async function savePortfolioData(input: unknown): Promise<PortfolioData> {
  const sanitized = sanitizePortfolioInput(input);
  const payload: PortfolioData = { ...sanitized, updatedAt: new Date().toISOString() };

  if (isGlobalConfigEnabled()) {
    const configId = getGlobalConfigId();
    const token = getVercelApiToken();

    if (!configId) {
      throw new Error(
        "Could not determine the Global Config ID from GLOBAL_CONFIG. Set GLOBAL_CONFIG_ID explicitly."
      );
    }
    if (!token) {
      throw new Error(
        "VERCEL_API_TOKEN is not configured. Add a Vercel access token to your environment to save changes to the Global Config."
      );
    }

    const teamId = process.env.VERCEL_TEAM_ID;
    const endpoint = `https://api.vercel.com/v1/global-config/${encodeURIComponent(
      configId
    )}/items${teamId ? `?teamId=${encodeURIComponent(teamId)}` : ""}`;

    const response = await fetch(endpoint, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: [
          {
            operation: "upsert",
            key: STORAGE_KEY,
            value: payload,
          },
        ],
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      let message = `Vercel API responded with status ${response.status}`;
      try {
        const body = (await response.json()) as { error?: { message?: string } };
        if (body?.error?.message) message = body.error.message;
      } catch {
        // ignore malformed error body
      }
      throw new Error(message);
    }

    return payload;
  }

  // Local development fallback
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(payload, null, 2), "utf8");
  return payload;
}
