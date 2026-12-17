"use client";

import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, RotateCcw, Save, UploadCloud } from "lucide-react";
import { defaultLanding } from "@/constants/data";
import { savePortfolio, uploadImage } from "@/lib/admin/client";
import type { LandingData, PortfolioData } from "@/types/portfolio";
import { Alert, Button, Card, Field, Input, PageHeader, Textarea } from "@/components/admin/ui";

export default function LandingForm({ initialData }: { initialData: PortfolioData }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [base, setBase] = useState(initialData);
  const [landing, setLanding] = useState<LandingData>(initialData.landing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const update = <K extends keyof LandingData>(key: K, value: LandingData[K]) => {
    setLanding((prev) => ({ ...prev, [key]: value }));
    setSuccess(null);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await uploadImage(file, "profile");
      update("profileImage", result.url);
      setSuccess("Profile image uploaded. Don't forget to save your changes.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const saved = await savePortfolio({ ...base, landing });
      setBase(saved);
      setLanding(saved.landing);
      setSuccess("Landing page updated successfully.");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <PageHeader
        title="Landing Page"
        description="Update the profile panel shown on the home page: photo, name, role and tagline."
        actions={
          <Button type="submit" loading={saving}>
            {!saving && <Save size={15} />}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        }
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <Card className="flex flex-col gap-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full Name">
            <Input
              value={landing.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Mohamed Slaoui"
              required
            />
          </Field>
          <Field label="Role / Title">
            <Input
              value={landing.role}
              onChange={(e) => update("role", e.target.value)}
              placeholder="Software Engineer Student"
              required
            />
          </Field>
        </div>

        <Field label="Tagline" hint="Short description shown under your name.">
          <Textarea
            value={landing.tagline}
            onChange={(e) => update("tagline", e.target.value)}
            rows={3}
            placeholder="Full-stack developer crafting clean, functional digital experiences"
          />
        </Field>

        <div className="flex flex-col gap-4">
          <span className="font-montserrat text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Profile Image
          </span>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/5">
              {landing.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={landing.profileImage}
                  alt={landing.name || "Profile"}
                  className="size-full object-cover"
                />
              ) : (
                <ImagePlus size={26} className="text-neutral-500" />
              )}
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <Loader2 size={22} className="animate-spin" />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="hidden"
                onChange={handleFileChange}
              />
              <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                loading={uploading}
              >
                {!uploading && <UploadCloud size={15} />}
                {uploading ? "Uploading..." : "Upload Image"}
              </Button>
              <Button
                variant="ghost"
                onClick={() => update("profileImage", defaultLanding.profileImage)}
                disabled={uploading}
              >
                <RotateCcw size={14} />
                Use Default
              </Button>
            </div>
          </div>
          <p className="font-montserrat text-xs text-neutral-500">
            JPEG, PNG, WebP, GIF or AVIF — max 4 MB.
          </p>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={saving}>
          {!saving && <Save size={15} />}
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
