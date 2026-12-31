import type { Metadata } from "next";
import { projectFilterSchema } from "@/content/schemas";
import type { ProjectFilterId } from "@/content/projects";
import { Hero } from "@/components/home/Hero";
import { Experience } from "@/components/home/Experience";
import { Projects } from "@/components/projects/Projects";
import { Skills } from "@/components/home/Skills";
import { Education } from "@/components/home/Education";
import { Contact } from "@/components/home/Contact";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const rawFilter = Array.isArray(params.filter) ? params.filter[0] : params.filter;
  const parsedFilter = projectFilterSchema.safeParse(rawFilter);
  const initialFilter: ProjectFilterId = parsedFilter.success ? parsedFilter.data : "all";

  return (
    <main id="main-content" className="relative z-10">
      <Hero />
      <Experience />
      <Projects initialFilter={initialFilter} />
      <Skills />
      <Education />
      <Contact />
    </main>
  );
}
