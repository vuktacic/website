import type { Metadata } from "next";
import ArticleLayout from "@/components/article/layout";
import { getProject, projects } from "@/content/projects";
import { share } from "@/content/share";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
    const project = getProject((await params).slug);
    return {
        title: `${project.title} | Vuk Tacic`,
        description: project.description,
        openGraph: share({
            title: project.title,
            description: project.description,
            path: `/projects/${project.slug}`,
            image: { url: `/share/${project.slug}.jpg`, width: 1200, height: 630, alt: project.alt },
        }),
    };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
    return <ArticleLayout project={getProject((await params).slug)} />;
}
