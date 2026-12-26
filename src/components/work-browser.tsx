"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ProjectCard } from "@/components/project-card";
import type { Project } from "@/lib/data";

export function WorkBrowser({ projects, categories }: { projects: Project[]; categories: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => ["All", ...categories.filter((category, index) => categories.indexOf(category) === index)],
    [categories],
  );
  const initial = searchParams.get("category");
  const [filter, setFilter] = useState(initial && filters.includes(initial) ? initial : "All");

  useEffect(() => {
    const next = searchParams.get("category");
    setFilter(next && filters.includes(next) ? next : "All");
  }, [searchParams, filters]);

  const visible = useMemo(
    () => (filter === "All" ? projects : projects.filter((project) => project.category === filter)),
    [filter, projects],
  );

  function select(category: string) {
    setFilter(category);
    const params = new URLSearchParams(searchParams.toString());
    if (category === "All") params.delete("category");
    else params.set("category", category);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div>
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 -mx-4 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur-md sm:-mx-5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter projects">
          {filters.map((category) => {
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
                className={`press h-10 shrink-0 rounded-full border px-3 text-sm whitespace-nowrap ${
                  selected ? "border-ink bg-ink text-paper" : "border-line text-muted hover:text-ink"
                }`}
              >
                {category}
                <span className={`ml-1.5 tabular-nums ${selected ? "text-paper/70" : "text-muted"}`}>{count}</span>
              </button>
            );
          })}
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
