import type { Metadata } from "next";
import ArticleLayout from "@/components/article/layout";
import { getProject, projects } from "@/content/projects";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
    const project = getProject((await params).slug);
    return { title: `${project.title} | Vuk Tacic`, description: project.description };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
    return <ArticleLayout project={getProject((await params).slug)} />;
}
