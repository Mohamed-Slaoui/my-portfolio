"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, GraduationCap, Plus, Save, Trash2, Wrench } from "lucide-react";
import { savePortfolio } from "@/lib/admin/client";
import type { AboutData, EducationItem, PortfolioData } from "@/types/portfolio";
import { Alert, Button, Card, Field, Input, PageHeader, Textarea } from "@/components/admin/ui";

interface SkillGroupForm {
  label: string;
  itemsText: string;
}

function toSkillForm(skills: AboutData["skills"]): SkillGroupForm[] {
  return skills.map((group) => ({ label: group.label, itemsText: group.items.join(", ") }));
}

function move<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function AboutForm({ initialData }: { initialData: PortfolioData }) {
  const router = useRouter();
  const [base, setBase] = useState(initialData);
  const [intro, setIntro] = useState(initialData.about.intro);
  const [highlight, setHighlight] = useState(initialData.about.highlight);
  const [bio, setBio] = useState(initialData.about.bio);
  const [skills, setSkills] = useState<SkillGroupForm[]>(() => toSkillForm(initialData.about.skills));
  const [education, setEducation] = useState<EducationItem[]>(initialData.about.education);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const clearStatus = () => setSuccess(null);

  const updateSkill = (index: number, patch: Partial<SkillGroupForm>) => {
    setSkills((prev) => prev.map((group, i) => (i === index ? { ...group, ...patch } : group)));
    clearStatus();
  };

  const addSkill = () => {
    setSkills((prev) => [...prev, { label: "", itemsText: "" }]);
    clearStatus();
  };

  const removeSkill = (index: number) => {
    setSkills((prev) => prev.filter((_, i) => i !== index));
    clearStatus();
  };

  const updateEducation = (index: number, patch: Partial<EducationItem>) => {
    setEducation((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    clearStatus();
  };

  const addEducation = () => {
    setEducation((prev) => [...prev, { degree: "", school: "", period: "" }]);
    clearStatus();
  };

  const removeEducation = (index: number) => {
    setEducation((prev) => prev.filter((_, i) => i !== index));
    clearStatus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const about: AboutData = {
      intro: intro.trim(),
      highlight: highlight.trim(),
      bio: bio.trim(),
      skills: skills
        .map((group) => ({
          label: group.label.trim(),
          items: group.itemsText
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        }))
        .filter((group) => group.label.length > 0 || group.items.length > 0),
      education: education
        .map((item) => ({
          degree: item.degree.trim(),
          school: item.school.trim(),
          period: item.period.trim(),
        }))
        .filter((item) => item.degree.length > 0),
    };

    try {
      const saved = await savePortfolio({ ...base, about });
      setBase(saved);
      setIntro(saved.about.intro);
      setHighlight(saved.about.highlight);
      setBio(saved.about.bio);
      setSkills(toSkillForm(saved.about.skills));
      setEducation(saved.about.education);
      setSuccess("About section updated successfully.");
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
        title="About Section"
        description="Edit your intro, bio, skills and education shown on the About page."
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
        <h2 className="font-montserrat text-base font-semibold text-white">Intro & Bio</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Intro (start of sentence)" hint="Rendered before the highlighted text.">
            <Input value={intro} onChange={(e) => { setIntro(e.target.value); clearStatus(); }} placeholder="I'm Mohamed, a" />
          </Field>
          <Field label="Highlighted text" hint="Rendered in white inside the intro sentence.">
            <Input
              value={highlight}
              onChange={(e) => { setHighlight(e.target.value); clearStatus(); }}
              placeholder="Software Engineering Student"
            />
          </Field>
        </div>
        <Field label="Bio">
          <Textarea
            value={bio}
            onChange={(e) => { setBio(e.target.value); clearStatus(); }}
            rows={5}
            placeholder="Tell visitors about yourself..."
          />
        </Field>
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Wrench size={17} className="text-neutral-400" />
            <h2 className="font-montserrat text-base font-semibold text-white">Skills</h2>
          </div>
          <Button variant="secondary" onClick={addSkill}>
            <Plus size={15} />
            Add Group
          </Button>
        </div>

        {skills.length === 0 && (
          <p className="font-montserrat text-sm text-neutral-500">No skill groups yet.</p>
        )}

        <div className="flex flex-col gap-3">
          {skills.map((group, index) => (
            <div
              key={index}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-[0.8fr_1.2fr_auto] sm:items-end">
                <Field label="Group label">
                  <Input
                    value={group.label}
                    onChange={(e) => updateSkill(index, { label: e.target.value })}
                    placeholder="Frameworks"
                  />
                </Field>
                <Field label="Items">
                  <Input
                    value={group.itemsText}
                    onChange={(e) => updateSkill(index, { itemsText: e.target.value })}
                    placeholder="React, Next.js, Laravel"
                  />
                </Field>
                <div className="flex items-center gap-1 pb-0.5">
                  <button
                    type="button"
                    onClick={() => { setSkills((prev) => move(prev, index, -1)); clearStatus(); }}
                    disabled={index === 0}
                    className="cursor-pointer rounded-lg border border-white/10 p-2.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Move group up"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSkills((prev) => move(prev, index, 1)); clearStatus(); }}
                    disabled={index === skills.length - 1}
                    className="cursor-pointer rounded-lg border border-white/10 p-2.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Move group down"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSkill(index)}
                    className="cursor-pointer rounded-lg border border-red-500/20 p-2.5 text-red-400 transition-colors hover:bg-red-500/15"
                    aria-label="Remove group"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <GraduationCap size={17} className="text-neutral-400" />
            <h2 className="font-montserrat text-base font-semibold text-white">Education</h2>
          </div>
          <Button variant="secondary" onClick={addEducation}>
            <Plus size={15} />
            Add Education
          </Button>
        </div>

        {education.length === 0 && (
          <p className="font-montserrat text-sm text-neutral-500">No education entries yet.</p>
        )}

        <div className="flex flex-col gap-3">
          {education.map((item, index) => (
            <div key={index} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="grid gap-3 sm:grid-cols-[1.1fr_1fr_0.6fr_auto] sm:items-end">
                <Field label="Degree">
                  <Input
                    value={item.degree}
                    onChange={(e) => updateEducation(index, { degree: e.target.value })}
                    placeholder="Software Engineering Degree"
                  />
                </Field>
                <Field label="School">
                  <Input
                    value={item.school}
                    onChange={(e) => updateEducation(index, { school: e.target.value })}
                    placeholder="ENSIASD, TAROUDANT"
                  />
                </Field>
                <Field label="Period">
                  <Input
                    value={item.period}
                    onChange={(e) => updateEducation(index, { period: e.target.value })}
                    placeholder="2024 - Present"
                  />
                </Field>
                <div className="flex items-center gap-1 pb-0.5">
                  <button
                    type="button"
                    onClick={() => { setEducation((prev) => move(prev, index, -1)); clearStatus(); }}
                    disabled={index === 0}
                    className="cursor-pointer rounded-lg border border-white/10 p-2.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Move education up"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEducation((prev) => move(prev, index, 1)); clearStatus(); }}
                    disabled={index === education.length - 1}
                    className="cursor-pointer rounded-lg border border-white/10 p-2.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Move education down"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeEducation(index)}
                    className="cursor-pointer rounded-lg border border-red-500/20 p-2.5 text-red-400 transition-colors hover:bg-red-500/15"
                    aria-label="Remove education"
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
