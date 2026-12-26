import Link from "next/link";
import type { Project } from "@/lib/data";
import { ActiveToggle } from "@/components/admin/active-toggle";
import { ProjectImageField } from "@/components/admin/project-image-field";
import { SwitchField } from "@/components/admin/switch-field";
import { fieldClass, hintClass, labelClass } from "@/components/admin/ui";
import { projectCoverSrc, projectIconSrc } from "@/components/project-visual";

export function ProjectFields({
  project,
  categories,
}: {
  project?: Project;
  categories: string[];
}) {
  const options = categories.length > 0 ? categories : project?.category ? [project.category] : [];
  const selected = project?.category && options.includes(project.category) ? project.category : options[0] ?? "";

  return (
    <div className="grid gap-5">
      {project?.slug ? <input type="hidden" name="originalSlug" value={project.slug} /> : null}

      <label className={labelClass}>
        Name
        <input className={fieldClass} name="name" required defaultValue={project?.name ?? ""} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Slug
          <input
            className={fieldClass}
            name="slug"
            defaultValue={project?.slug ?? ""}
            placeholder="Generated from the name if empty"
          />
          <span className={hintClass}>URL key for /work/your-slug</span>
        </label>
        <label className={labelClass}>
          Category
          <select className={fieldClass} name="category" required defaultValue={selected} disabled={options.length === 0}>
            {options.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
          <span className={hintClass}>
            <Link href="/admin/categories" className="underline decoration-line underline-offset-4 hover:text-clay">
              Add or delete categories
            </Link>
          </span>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Organization
          <input className={fieldClass} name="org" required defaultValue={project?.org ?? ""} />
        </label>
        <label className={labelClass}>
          Period
          <input className={fieldClass} name="period" required defaultValue={project?.period ?? ""} />
        </label>
      </div>

      <ProjectImageField
        name="icon"
        fileName="iconFile"
        label="App icon"
        hint="JPG, PNG, or WebP. Shown on project cards and the case study page."
        current={project ? projectIconSrc(project.slug, project.icon) : ""}
        previewClass="aspect-square w-32 rounded-[1.15rem] border border-line bg-white object-contain"
      />

      <ProjectImageField
        name="cover"
        fileName="coverFile"
        clearName="clearCover"
        label="Cover image"
        hint="Optional artwork for the project page. Leave empty if the app has no cover."
        current={project ? projectCoverSrc(project.slug, project.cover) : ""}
        previewClass="aspect-[16/10] w-32 rounded-[1.15rem] border border-line bg-card object-contain"
      />

      <label className={labelClass}>
        Summary
        <textarea className={fieldClass} name="summary" required rows={3} defaultValue={project?.summary ?? ""} />
      </label>

      <label className={labelClass}>
        Outcome
        <input className={fieldClass} name="outcome" defaultValue={project?.outcome ?? ""} />
        <span className={hintClass}>Optional result line, such as retention or download growth.</span>
      </label>

      <label className={labelClass}>
        What you did
        <textarea
          className={fieldClass}
          name="points"
          rows={4}
          defaultValue={project?.points.join("\n") ?? ""}
          placeholder="One point per line"
        />
      </label>

      <label className={labelClass}>
        Stack
        <textarea
          className={fieldClass}
          name="stack"
          rows={3}
          defaultValue={project?.stack.join("\n") ?? ""}
          placeholder="One item per line"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          App Store URL
          <input className={fieldClass} name="appStore" defaultValue={project?.appStore ?? ""} />
        </label>
        <label className={labelClass}>
          Play Store URL
          <input className={fieldClass} name="playStore" defaultValue={project?.playStore ?? ""} />
        </label>
      </div>

      <SwitchField
        name="featured"
        defaultChecked={Boolean(project?.featured)}
        title="Feature on the home page"
        description="Featured projects appear in the selected work section."
      />

      <ActiveToggle defaultChecked={project?.active !== false} />
    </div>
  );
}
