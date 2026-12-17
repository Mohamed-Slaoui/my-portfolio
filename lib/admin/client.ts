import type { PortfolioData, PortfolioInput } from "@/types/portfolio";

export interface PortfolioSaveResponse {
  data: PortfolioData;
  storage: {
    dataBackend: "global-config" | "local";
    blobBackend: "vercel-blob" | "local";
    canSave: boolean;
    configId: string | null;
    warnings: string[];
  };
}

export async function savePortfolio(data: PortfolioInput | PortfolioData): Promise<PortfolioData> {
  const response = await fetch("/api/admin/portfolio", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // ignore
  }

  if (!response.ok) {
    const message =
      (body as { error?: string } | null)?.error || `Failed to save (${response.status})`;
    throw new Error(message);
  }

  return (body as PortfolioSaveResponse).data;
}

export interface UploadResponse {
  url: string;
  pathname: string;
  contentType: string;
  backend?: "vercel-blob" | "local";
}

export async function uploadImage(file: File, folder = "general"): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // ignore
  }

  if (!response.ok) {
    const message =
      (body as { error?: string } | null)?.error || `Upload failed (${response.status})`;
    throw new Error(message);
  }

  return body as UploadResponse;
}
