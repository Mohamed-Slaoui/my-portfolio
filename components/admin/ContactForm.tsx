"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Link2, Plus, Save, Trash2 } from "lucide-react";
import { savePortfolio } from "@/lib/admin/client";
import { getSocialIcon } from "@/lib/social-icons";
import type { ContactData, PortfolioData, SocialLink } from "@/types/portfolio";
import { Alert, Button, Card, Field, Input, PageHeader, Textarea } from "@/components/admin/ui";

function move(list: SocialLink[], index: number, direction: -1 | 1): SocialLink[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function ContactForm({ initialData }: { initialData: PortfolioData }) {
  const router = useRouter();
  const [base, setBase] = useState(initialData);
  const [contact, setContact] = useState<ContactData>(initialData.contact);
  const [socials, setSocials] = useState<SocialLink[]>(initialData.socials);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const clearStatus = () => setSuccess(null);

  const update = <K extends keyof ContactData>(key: K, value: ContactData[K]) => {
    setContact((prev) => ({ ...prev, [key]: value }));
    clearStatus();
  };

  const updateSocial = (index: number, patch: Partial<SocialLink>) => {
    setSocials((prev) => prev.map((social, i) => (i === index ? { ...social, ...patch } : social)));
    clearStatus();
  };

  const addSocial = () => {
    setSocials((prev) => [...prev, { name: "", href: "" }]);
    clearStatus();
  };

  const removeSocial = (index: number) => {
    setSocials((prev) => prev.filter((_, i) => i !== index));
    clearStatus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const cleanSocials = socials
        .map((social) => ({ name: social.name.trim(), href: social.href.trim() }))
        .filter((social) => social.name.length > 0 && social.href.length > 0);

      const saved = await savePortfolio({ ...base, contact, socials: cleanSocials });
      setBase(saved);
      setContact(saved.contact);
      setSocials(saved.socials);
      setSuccess("Contact section updated successfully.");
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
        title="Contact"
        description="Update your contact details, contact page text and social links shown across the site."
        actions={
          <Button type="submit" loading={saving}>
            {!saving && <Save size={15} />}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        }
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <Card className="flex flex-col gap-5">
        <h2 className="font-montserrat text-base font-semibold text-white">Contact Details</h2>

        <Field label="Headline" hint="Text under the big Contact heading.">
          <Textarea
            value={contact.subtitle}
            onChange={(e) => update("subtitle", e.target.value)}
            rows={2}
          />
        </Field>

        <Field label="Reach Out description" hint="Text inside the Reach Out card.">
          <Textarea
            value={contact.description}
            onChange={(e) => update("description", e.target.value)}
            rows={2}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email">
            <Input
              type="email"
              value={contact.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="you@example.com"
            />
          </Field>
          <Field label="Phone">
            <Input
              type="text"
              value={contact.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="+212 600 000 000"
            />
          </Field>
          <Field label="Location" className="sm:col-span-2">
            <Input
              value={contact.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="Morocco"
            />
          </Field>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Link2 size={17} className="text-neutral-400" />
            <h2 className="font-montserrat text-base font-semibold text-white">Social Links</h2>
          </div>
          <Button variant="secondary" onClick={addSocial}>
            <Plus size={15} />
            Add Link
          </Button>
        </div>
        <p className="font-montserrat text-xs text-neutral-500">
          Icons are matched by name (GitHub, LinkedIn, Twitter, Instagram, Facebook, YouTube, Mail, Website, etc.).
        </p>

        {socials.length === 0 && (
          <p className="font-montserrat text-sm text-neutral-500">No social links yet.</p>
        )}

        <div className="flex flex-col gap-3">
          {socials.map((social, index) => (
            <div key={index} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="grid gap-3 sm:grid-cols-[0.7fr_1.3fr_auto] sm:items-end">
                <Field label="Name">
                  <Input
                    value={social.name}
                    onChange={(e) => updateSocial(index, { name: e.target.value })}
                    placeholder="GitHub"
                  />
                </Field>
                <Field label="URL">
                  <Input
                    value={social.href}
                    onChange={(e) => updateSocial(index, { href: e.target.value })}
                    placeholder="https://github.com/username"
                  />
                </Field>
                <div className="flex items-center gap-1 pb-0.5">
                  <span className="mr-1 flex size-9 items-center justify-center rounded-lg border border-white/10 text-neutral-300">
                    {getSocialIcon(social.name || "link", { size: 15 })}
                  </span>
                  <button
                    type="button"
                    onClick={() => { setSocials((prev) => move(prev, index, -1)); clearStatus(); }}
                    disabled={index === 0}
                    className="cursor-pointer rounded-lg border border-white/10 p-2.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Move link up"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSocials((prev) => move(prev, index, 1)); clearStatus(); }}
                    disabled={index === socials.length - 1}
                    className="cursor-pointer rounded-lg border border-white/10 p-2.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Move link down"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSocial(index)}
                    className="cursor-pointer rounded-lg border border-red-500/20 p-2.5 text-red-400 transition-colors hover:bg-red-500/15"
                    aria-label="Remove link"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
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
