import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/admin/auth";
import { getPortfolioData, getStorageStatus, savePortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getPortfolioData({ fresh: true });
  return NextResponse.json({ data, storage: getStorageStatus() });
}

export async function PUT(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const data = await savePortfolioData(body);
    return NextResponse.json({ data, storage: getStorageStatus() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save data";
    console.error("[api/admin/portfolio] Save failed:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
