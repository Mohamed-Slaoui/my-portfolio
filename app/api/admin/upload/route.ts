import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/admin/auth";
import { isVercelBlobEnabled } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Vercel server uploads are limited to 4.5 MB (multipart overhead included).
const MAX_FILE_SIZE = 4 * 1024 * 1024;

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

export async function POST(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const extension = MIME_EXTENSIONS[file.type];
  if (!extension) {
    return NextResponse.json(
      { error: "Unsupported file type. Use JPEG, PNG, WebP, GIF or AVIF images." },
      { status: 400 }
    );
  }

  if (file.size <= 0) {
    return NextResponse.json({ error: "The file is empty" }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File is too large. Maximum size is 4 MB per image." },
      { status: 400 }
    );
  }

  const rawFolder = String(form.get("folder") ?? "general").toLowerCase();
  const folder = rawFolder.replace(/[^a-z0-9-]/g, "") || "general";

  const baseName =
    (file.name || "image")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "image";

  try {
    if (isVercelBlobEnabled()) {
      const blob = await put(`portfolio/${folder}/${Date.now()}-${baseName}${extension}`, file, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type,
      });

      return NextResponse.json({
        url: blob.url,
        pathname: blob.pathname,
        contentType: blob.contentType,
        backend: "vercel-blob",
      });
    }

    // Local development fallback when BLOB_READ_WRITE_TOKEN is not configured
    const localDir = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(localDir, { recursive: true });
    const localName = `${Date.now()}-${randomUUID().slice(0, 8)}-${baseName}${extension}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(localDir, localName), buffer);

    return NextResponse.json({
      url: `/uploads/${folder}/${localName}`,
      pathname: `uploads/${folder}/${localName}`,
      contentType: file.type,
      backend: "local",
    });
  } catch (error) {
    console.error("[api/admin/upload] Upload failed:", error);
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
