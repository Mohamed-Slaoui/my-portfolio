"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ExternalLink,
  ImagePlus,
  Loader2,
  Monitor,
  Pencil,
  Plus,
  Save,
  Smartphone,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { savePortfolio, uploadImage } from "@/lib/admin/client";
import type { ImageType, PortfolioData, Project, ProjectImage } from "@/types/portfolio";
import {
  Alert,
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Textarea,
  Toggle,
  inputClass,
} from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_FILE_SIZE = 4 * 1024 * 1024;

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/* -------------------------------------------------------------------------- */
/*                              Project Form Modal                            */
/* -------------------------------------------------------------------------- */

function ProjectFormModal({
  project,
  suggestedId,
  onClose,
  onSave,
}: {
  /** null when creating a new project */
  project: Project | null;
  suggestedId: number;
  onClose: () => void;
  onSave: (project: Project) => Promise<boolean>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [projectName, setProjectName] = useState(project?.projectName ?? "");
  const [title, setTitle] = useState(project?.title ?? "");
  const [subtitle, setSubtitle] = useState(project?.subtitle ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [link, setLink] = useState(project?.link ?? "");
  const [current, setCurrent] = useState(project?.current ?? false);
  const [images, setImages] = useState<ProjectImage[]>(project?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadLabel, setUploadLabel] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const busy = uploading || submitting;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  const handleToggleCurrent = (value: boolean) => {
    setCurrent(value);
    if (value && !title.trim()) {
      setTitle(`${new Date().getFullYear()} – Present`);
    }
  };

  const handleFilesChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setUploadError(null);
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        setUploadLabel(`Uploading ${i + 1} of ${files.length}...`);

        if (!ACCEPTED_TYPES.includes(file.type)) {
          throw new Error(`${file.name}: unsupported file type. Use JPEG, PNG, WebP, GIF or AVIF.`);
        }
        if (file.size > MAX_FILE_SIZE) {
          throw new Error(`${file.name}: file is too large (max 4 MB per image).`);
        }

        const result = await uploadImage(file, "projects");
        setImages((prev) => [...prev, { src: result.url, type: "desktop" }]);
      }
    } catch (uploadFailure) {
      setUploadError(uploadFailure instanceof Error ? uploadFailure.message : "Upload failed");
    } finally {
      setUploading(false);
      setUploadLabel("");
    }
  };

  const updateImageType = (index: number, type: ImageType) => {
    setImages((prev) => prev.map((img, i) => (i === index ? { ...img, type } : img)));
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!projectName.trim()) {
      setFormError("Project name is required.");
      return;
    }
    if (!title.trim()) {
      setFormError("Period is required (e.g. 2026 – Present).");
      return;
    }
    if (!description.trim()) {
      setFormError("Description is required.");
      return;
    }

    const trimmedLink = link.trim();
    const normalizedLink = trimmedLink
      ? /^https?:\/\//i.test(trimmedLink)
        ? trimmedLink
        : `https://${trimmedLink}`
      : undefined;

    const payload: Project = {
      id: project?.id ?? suggestedId,
      projectName: projectName.trim(),
      title: title.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      ...(normalizedLink ? { link: normalizedLink } : {}),
      current,
      images,
    };

    setSubmitting(true);
    try {
      const saved = await onSave(payload);
      if (!saved) {
        setFormError("Could not save the project. Check the error message on the page.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:p-8"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="mx-auto w-full max-w-3xl rounded-3xl border border-white/10 bg-neutral-950 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="font-grandslang text-3xl leading-none text-white">
              {project ? "Edit Project" : "New Project"}
            </h2>
            <p className="mt-1.5 font-montserrat text-xs text-neutral-500">
              {project ? "Update the project details and screenshots." : "Add a new entry to your projects timeline."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="cursor-pointer rounded-full border border-white/10 p-2.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-6 py-6">
          {formError && <Alert>{formError}</Alert>}

          <Field label="Project Name">
            <Input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="CodeQuest"
              required
              autoFocus
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Period" hint="e.g. 2026 – Present or Dec – 2024">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="2026 – Present"
                required
              />
            </Field>
            <Field label="Context / Subtitle" hint="e.g. Part-time Job at Marokko Biz">
              <Input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Personal Project"
              />
            </Field>
          </div>

          <Toggle
            checked={current}
            onChange={handleToggleCurrent}
            label="Currently working on this project"
            description="Shows a 'Currently working' badge on the projects timeline."
          />

          <Field label="Description">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              placeholder="What was this project about and what did you build?"
              required
            />
          </Field>

          <Field label="Project Link" hint="Optional — GitHub repository or live website.">
            <Input
              type="text"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://github.com/username/project"
            />
          </Field>

          {/* Images */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-montserrat text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Project Images
                </span>
                <p className="mt-1 font-montserrat text-xs text-neutral-500">
                  Upload screenshots (max 4 MB each). Choose how each one is framed.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_TYPES.join(",")}
                multiple
                className="hidden"
                onChange={handleFilesChange}
              />
              <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                loading={uploading}
              >
                {!uploading && <UploadCloud size={15} />}
                {uploading ? uploadLabel || "Uploading..." : "Upload Images"}
              </Button>
            </div>

            {uploadError && <Alert>{uploadError}</Alert>}

            {images.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-10 text-center">
                <ImagePlus size={22} className="text-neutral-600" />
                <p className="font-montserrat text-sm text-neutral-500">
                  No images yet. Upload screenshots to show in the project gallery.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {images.map((image, index) => (
                  <div
                    key={`${image.src}-${index}`}
                    className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]"
                  >
                    <div className="relative h-36 bg-black/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image.src}
                        alt={`Project image ${index + 1}`}
                        className="size-full object-cover object-top"
                      />
                    </div>
                    <div className="flex items-center gap-2 p-2.5">
                      <select
                        value={image.type}
                        onChange={(e) => updateImageType(index, e.target.value as ImageType)}
                        className={cn(inputClass, "min-w-0 flex-1 py-1.5 text-xs")}
                        aria-label="Image display type"
                      >
                        <option value="desktop" className="bg-neutral-900">
                          Desktop
                        </option>
                        <option value="mobile" className="bg-neutral-900">
                          Mobile
                        </option>
                      </select>
                      <span className="text-neutral-500">
                        {image.type === "mobile" ? <Smartphone size={14} /> : <Monitor size={14} />}
                      </span>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => moveItem(prev, index, -1))}
                        disabled={index === 0}
                        className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label="Move image earlier"
                      >
                        <ArrowLeft size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => moveItem(prev, index, 1))}
                        disabled={index === images.length - 1}
                        className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label="Move image later"
                      >
                        <ArrowRight size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="cursor-pointer rounded-lg border border-red-500/20 p-1.5 text-red-400 transition-colors hover:bg-red-500/15"
                        aria-label="Remove image"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting || uploading}>
              {!(submitting || uploading) && <Save size={15} />}
              {submitting ? "Saving..." : project ? "Save Project" : "Create Project"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Delete Confirmation                           */
/* -------------------------------------------------------------------------- */

function DeleteConfirmModal({
  project,
  deleting,
  onCancel,
  onConfirm,
}: {
  project: Project;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!deleting) onCancel();
      }}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-white/10 bg-neutral-950 p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex size-11 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-300">
          <Trash2 size={18} />
        </div>
        <h2 className="mt-4 font-montserrat text-lg font-semibold text-white">Delete Project</h2>
        <p className="mt-2 font-montserrat text-sm leading-relaxed text-neutral-400">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-white">{project.projectName}</span>? This cannot be
          undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={deleting}>
            {!deleting && <Trash2 size={15} />}
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Projects Manager                             */
/* -------------------------------------------------------------------------- */

export default function ProjectsManager({ initialData }: { initialData: PortfolioData }) {
  const router = useRouter();
  const [base, setBase] = useState(initialData);
  const [projects, setProjects] = useState<Project[]>(initialData.projects);
  const [savingList, setSavingList] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [modal, setModal] = useState<{ project: Project | null } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const suggestedId = useMemo(
    () => projects.reduce((max, project) => Math.max(max, project.id), 0) + 1,
    [projects]
  );

  const persistProjects = async (next: Project[]): Promise<boolean> => {
    setSavingList(true);
    setError(null);
    setSuccess(null);
    try {
      const saved = await savePortfolio({ ...base, projects: next });
      setBase(saved);
      setProjects(saved.projects);
      setSuccess("Projects updated successfully.");
      router.refresh();
      return true;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Failed to save projects");
      return false;
    } finally {
      setSavingList(false);
    }
  };

  const handleSaveProject = async (project: Project): Promise<boolean> => {
    const exists = projects.some((item) => item.id === project.id);
    const next = exists
      ? projects.map((item) => (item.id === project.id ? project : item))
      : [project, ...projects];
    const ok = await persistProjects(next);
    if (ok) setModal(null);
    return ok;
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const ok = await persistProjects(projects.filter((item) => item.id !== deleteTarget.id));
    if (ok) setDeleteTarget(null);
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const next = moveItem(projects, index, direction);
    if (next === projects) return;
    await persistProjects(next);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Projects"
        description="Add, edit, reorder or delete the projects shown on your timeline. Mark ongoing work as 'Currently working'."
        actions={
          <Button onClick={() => setModal({ project: null })} disabled={savingList}>
            <Plus size={15} />
            Add Project
          </Button>
        }
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      {savingList && (
        <div className="flex items-center gap-2 font-montserrat text-xs text-neutral-400">
          <Loader2 size={14} className="animate-spin" />
          Saving changes...
        </div>
      )}

      {projects.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 py-14 text-center">
          <ImagePlus size={26} className="text-neutral-600" />
          <h2 className="font-montserrat text-lg font-semibold text-white">No projects yet</h2>
          <p className="max-w-sm font-montserrat text-sm text-neutral-400">
            Add your first project to start building your timeline.
          </p>
          <Button className="mt-2" onClick={() => setModal({ project: null })}>
            <Plus size={15} />
            Add Project
          </Button>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {projects.map((project, index) => {
            const cover = project.images[0];
            return (
              <Card key={project.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                  {/* Thumbnail */}
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] md:h-20 md:w-32">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover.src}
                        alt={project.projectName}
                        className="size-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-neutral-600">
                        <ImagePlus size={20} />
                      </div>
                    )}
                    {project.images.length > 0 && (
                      <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/70 px-2 py-0.5 font-montserrat text-[10px] text-white">
                        {project.images.length} image{project.images.length === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>

                  {/* Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-montserrat text-base font-semibold text-white break-words">
                        {project.projectName}
                      </h2>
                      {project.current && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-montserrat text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Currently working
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-montserrat text-xs text-neutral-500">
                      {project.title}
                      {project.subtitle ? ` · ${project.subtitle}` : ""}
                    </p>
                    <p className="mt-2 line-clamp-2 font-montserrat text-sm text-neutral-400">
                      {project.description}
                    </p>
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex max-w-full items-center gap-1.5 truncate font-montserrat text-xs text-sky-300 hover:underline"
                      >
                        <ExternalLink size={12} className="shrink-0" />
                        <span className="truncate">{project.link}</span>
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleMove(index, -1)}
                      disabled={index === 0 || savingList}
                      className="cursor-pointer rounded-lg border border-white/10 p-2 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label="Move project up"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(index, 1)}
                      disabled={index === projects.length - 1 || savingList}
                      className="cursor-pointer rounded-lg border border-white/10 p-2 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label="Move project down"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <Button
                      variant="secondary"
                      className="px-3.5 py-2 text-xs"
                      onClick={() => setModal({ project })}
                      disabled={savingList}
                    >
                      <Pencil size={13} />
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      className="px-3.5 py-2 text-xs"
                      onClick={() => setDeleteTarget(project)}
                      disabled={savingList}
                    >
                      <Trash2 size={13} />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {modal && (
        <ProjectFormModal
          project={modal.project}
          suggestedId={suggestedId}
          onClose={() => setModal(null)}
          onSave={handleSaveProject}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          project={deleteTarget}
          deleting={savingList}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
