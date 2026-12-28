import type { Metadata } from "next";
import Bottom from "@/components/bottom";
import { ProjectRow } from "@/components/project-parts";
import SiteHeader from "@/components/site-header";
import { projects } from "@/content/projects";

export const metadata: Metadata = { title: "projects | Vuk Tacic" };

const years = [...new Set(projects.map((project) => project.year))].sort((a, b) => b - a);

/** Archive, variant 1. One line per project, grouped by year. */
export default function ProjectList() {
    return (
        <>
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl px-6 pt-12 sm:px-8 lg:px-24 lg:pt-20">
                <div className="max-w-4xl">
                    <h1 className="text-4xl font-semibold sm:text-5xl">projects</h1>
                    <p className="mt-4 text-zinc-300">things i&apos;ve built (and broken!)</p>
                    {years.map((year) => (
                        <ul key={year} aria-label={String(year)} className="mt-12">
                            {projects.filter((project) => project.year === year).map((project, index) => (
                                <li key={project.slug}><ProjectRow project={project} showYear={index === 0} links eager={index < 5} /></li>
                            ))}
                        </ul>
                    ))}
                </div>
            </main>
            <Bottom />
        </>
    );
}
