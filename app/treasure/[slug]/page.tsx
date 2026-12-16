import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteChrome from "@/components/site/SiteChrome";
import CaseStudy from "@/components/treasure/CaseStudy";
import { allProjects, getProject } from "@/data/treasure";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return allProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.title} — case study ${project.number} · Naimat`,
    description: `${project.tagline} ${project.description}`,
    openGraph: { images: [{ url: project.cover }] },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <SiteChrome className="treasure-sky">
      <CaseStudy project={project} />
    </SiteChrome>
  );
}
