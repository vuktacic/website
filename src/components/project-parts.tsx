import type { ReactNode } from "react";
import type { Project } from "@/content/projects";
import { ArrowIcon } from "./arrows";
import ProjectImage from "./project-image";
import SmartLink from "./smart-link";
import TextLink from "./text-link";

/** `hidden` is for a second link to the same page, so it isn't announced or tabbed to twice. */
function ProjectLink({ project, className, hidden = false, children }: { project: Project; className: string; hidden?: boolean; children: ReactNode }) {
    return <SmartLink href={`/projects/${project.slug}`} hidden={hidden} className={`hoverable ${className}`}>{children}</SmartLink>;
}

function Title({ project, className }: { project: Project; className: string }) {
    return (
        <h3 className={`font-semibold text-white ${className}`}>
            <span className="lift">{project.title}</span>{" "}
            <span className="nudge inline-block align-[-0.12em]"><ArrowIcon size={18} /></span>
        </h3>
    );
}

/** Tier plus outside links. Sits beside the main link, never inside it. */
function Details({ project, links }: { project: Project; links: boolean }) {
    return (
        <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-zinc-500">
            <span>{project.tier}</span>
            {links && project.links.map((link) => <TextLink key={link.href} href={link.href} iconSize={14} className="text-zinc-400">{link.label}</TextLink>)}
        </p>
    );
}

/** Dense row: year, title, one line, small picture. */
export function ProjectRow({ project, showYear = true, eager = false, links = false }: { project: Project; showYear?: boolean; eager?: boolean; links?: boolean }) {
    return (
        <div className="grid grid-cols-[minmax(0,1fr)_6rem] items-center gap-x-5 py-3 sm:grid-cols-[3.5rem_minmax(0,1fr)_10rem] sm:gap-x-8">
            <span className="hidden self-start pt-0.5 text-sm text-zinc-500 sm:block">{showYear && project.year}</span>
            <div className="min-w-0">
                <ProjectLink project={project} className="block">
                    <Title project={project} className="text-lg" />
                    <span className="mt-0.5 block text-sm leading-relaxed text-zinc-300">{project.summary}</span>
                </ProjectLink>
                <Details project={project} links={links} />
            </div>
            <ProjectLink project={project} className="block" hidden>
                <ProjectImage project={project} sizes="160px" eager={eager} still />
            </ProjectLink>
        </div>
    );
}

/** Picture first, text underneath. `size` sets how loud it is. */
export function ProjectCard({ project, size = "medium", eager = false, links = false }: { project: Project; size?: "medium" | "large"; eager?: boolean; links?: boolean }) {
    const large = size === "large";

    return (
        <div>
            <ProjectLink project={project} className="block">
                <ProjectImage project={project} eager={eager} sizes={large ? "(min-width: 1024px) 720px, calc(100vw - 48px)" : "(min-width: 640px) 520px, calc(100vw - 48px)"} />
                <span className="mt-4 flex items-baseline justify-between gap-4">
                    <Title project={project} className={large ? "text-2xl" : "text-xl"} />
                    <span className="shrink-0 text-sm text-zinc-500">{project.year}</span>
                </span>
                <span className={`mt-1 block max-w-prose leading-relaxed text-zinc-300 ${large ? "" : "text-sm"}`}>{large ? project.description : project.summary}</span>
            </ProjectLink>
            <Details project={project} links={links} />
        </div>
    );
}
