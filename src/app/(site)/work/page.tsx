import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkBrowser } from "@/components/work-browser";
import { getCategories, getProjects } from "@/lib/content";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Work",
  description: "Flutter apps shipped by Shine Aung Khant for streaming, commerce, education, and delivery.",
};

export default async function WorkPage() {
  const [projects, categories] = await Promise.all([getProjects(), getCategories()]);
  const categoryNames = [
    ...categories.map((category) => category.name),
    ...projects.map((project) => project.category),
  ].filter((name, index, all) => name && all.indexOf(name) === index);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-5 sm:pt-14">
      <p className="enter text-xs tracking-[0.16em] text-muted uppercase">Work</p>
      <h1 className="enter enter-1 mt-3 max-w-2xl font-serif text-4xl tracking-tight sm:text-5xl">
        Mobile products, with store links only where a public listing exists.
      </h1>
      <p className="enter enter-2 mt-4 max-w-2xl text-muted">
        Streaming and shopping apps are from AXRA Tech. The learning apps are from Strategy First.
        Delivery apps are freelance client work.
      </p>
      <div className="mt-10">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-[1.4rem] border border-line bg-card" />}>
          <WorkBrowser projects={projects} categories={categoryNames} />
        </Suspense>
      </div>
    </div>
  );
}
