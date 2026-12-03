"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ProjectCard } from "@/components/project-card";
import { categories, type Category, type Project } from "@/lib/data";

function isCategory(value: string | null): value is Category | "All" {
  return Boolean(value && (categories as string[]).includes(value));
}

export function WorkBrowser({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initial = isCategory(searchParams.get("category")) ? searchParams.get("category")! : "All";
  const [filter, setFilter] = useState<Category | "All">(initial as Category | "All");

  useEffect(() => {
    const next = isCategory(searchParams.get("category")) ? searchParams.get("category")! : "All";
    setFilter(next as Category | "All");
  }, [searchParams]);

  const visible = useMemo(
    () => (filter === "All" ? projects : projects.filter((project) => project.category === filter)),
    [filter, projects],
  );

  function select(category: Category | "All") {
    setFilter(category);
    const params = new URLSearchParams(searchParams.toString());
    if (category === "All") params.delete("category");
    else params.set("category", category);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-5 border-b border-line bg-paper/90 px-5 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto" role="tablist" aria-label="Filter projects">
            {categories.map((category) => {
              const selected = filter === category;
              const count =
                category === "All" ? projects.length : projects.filter((project) => project.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => select(category)}
                  className={`press h-10 shrink-0 rounded-full border px-3 text-sm ${
                    selected ? "border-ink bg-ink text-paper" : "border-line text-muted hover:text-ink"
                  }`}
                >
                  {category}
                  <span className={`ml-1.5 tabular-nums ${selected ? "text-paper/70" : "text-muted"}`}>{count}</span>
                </button>
              );
            })}
          </div>
          <p className="shrink-0 text-sm text-muted tabular-nums">{visible.length}</p>
        </div>
      </div>

      {projects.length === 0 ? (
        <p className="mt-10 text-muted">No projects are published yet.</p>
      ) : visible.length === 0 ? (
        <div className="mt-10 rounded-[1.4rem] border border-dashed border-line px-5 py-10 text-center">
          <p className="font-medium">No {filter.toLowerCase()} projects</p>
          <p className="mt-2 text-sm text-muted">Try another category, or switch back to All.</p>
          <button
            type="button"
            onClick={() => select("All")}
            className="press mt-5 inline-flex h-10 items-center rounded-full border border-line px-4 text-sm hover:border-ink"
          >
            Show all projects
          </button>
        </div>
      ) : (
        <ul key={filter} className="page-enter mt-6 grid gap-4 lg:grid-cols-2">
          {visible.map((project, index) => (
            <li key={project.slug} className="reveal">
              <ProjectCard project={project} index={index + 1} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
