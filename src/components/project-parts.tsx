import type { ReactNode } from "react";
import type { Project } from "@/content/projects";
import { ArrowIcon } from "./arrows";
import ProjectImage from "./project-image";
import SmartLink from "./smart-link";

/** `hidden` is for a second link to the same page, so it isn't announced or tabbed to twice. */
function ProjectLink({ project, className, hidden = false, children }: { project: Project; className: string; hidden?: boolean; children: ReactNode }) {
    return <SmartLink href={`/projects/${project.slug}`} hidden={hidden} className={`hoverable ${className}`}>{children}</SmartLink>;
}

function Title({ project, className }: { project: Project; className: string }) {
    return (
        <h3 className={`font-semibold text-white ${className}`}>
            <span className="lift">{project.title}</span>{" "}
            <span className="nudge inline-block align-middle"><ArrowIcon size={18} /></span>
        </h3>
    );
}

/** Dense row: year, title, one line, small picture. */
export function ProjectRow({ project, showYear = true, eager = false }: { project: Project; showYear?: boolean; eager?: boolean }) {
    return (
        <div className="grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-x-5 py-3 sm:grid-cols-[minmax(0,1fr)_10rem] sm:gap-x-8">
            <div className="grid min-w-0 items-baseline sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-x-8">
                <span className="hidden text-sm text-zinc-500 sm:block">{showYear && project.year}</span>
                <ProjectLink project={project} className="block">
                    <Title project={project} className="text-lg" />
                    <span className="mt-0.5 block text-sm leading-relaxed text-zinc-300">{project.description}</span>
                </ProjectLink>
            </div>
            <ProjectLink project={project} className="block" hidden>
                <ProjectImage project={project} sizes="160px" eager={eager} still />
            </ProjectLink>
        </div>
    );
}

/** Picture first, text underneath. */
export function ProjectCard({ project, eager = false }: { project: Project; eager?: boolean }) {
    return (
        <ProjectLink project={project} className="block">
            <ProjectImage project={project} eager={eager} sizes="(min-width: 640px) 520px, calc(100vw - 48px)" />
            <span className="mt-4 flex items-baseline justify-between gap-4">
                <Title project={project} className="text-xl" />
                <span className="shrink-0 text-sm text-zinc-500">{project.year}</span>
            </span>
            <span className="mt-1 block max-w-prose text-sm leading-relaxed text-zinc-300">{project.description}</span>
        </ProjectLink>
    );
}
