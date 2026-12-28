import { projects, type Project } from "@/content/projects";
import { headingId, sections as writeups, type Section, type Subsection } from "@/content/sections";
import ProjectImage from "../project-image";
import { ProjectCard, ProjectRow } from "../project-parts";
import SiteHeader from "../site-header";
import TextLink from "../text-link";
import { SectionBlock } from "./blocks";
import Contents from "./contents";
import Simulator from "./simulator";

/** Stand-in for text, so the column width and rhythm can be judged. */
function Lines({ count }: { count: number }) {
    return (
        <div aria-hidden="true" className="space-y-3">
            {Array.from({ length: count }, (_, index) => <div key={index} className="h-3 bg-zinc-900" style={{ width: index === count - 1 ? "55%" : "100%" }} />)}
        </div>
    );
}

function Slot({ label }: { label: string }) {
    return <div className="flex h-20 items-center justify-center bg-zinc-900 text-sm text-zinc-500">{label}</div>;
}

function Body({ project, part }: { project: Project; part: Subsection }) {
    return (
        <>
            {part.title === "resources"
                ? <p className="flex flex-wrap gap-x-6 gap-y-2">{project.links.map((link) => <TextLink key={link.href} href={link.href}>{link.label}</TextLink>)}</p>
                : <Lines count={4} />}
            {part.blocks.map((block, index) => <SectionBlock key={index} block={block} />)}
        </>
    );
}

function Writeup({ project, sections }: { project: Project; sections: Section[] }) {
    return (
        <div className="mt-12 grid lg:grid-cols-[13rem_minmax(0,42rem)] lg:gap-x-12">
            <Contents sections={sections} />
            <div className="min-w-0">
                <div className="grid gap-3 sm:grid-cols-2"><Slot label="role & team" /><Slot label="tools & timeline" /></div>
                {sections.map((section) => (
                    <section key={section.title} aria-labelledby={headingId(section.title)} className="mt-14">
                        <h2 id={headingId(section.title)} className="mb-5 scroll-mt-8 text-2xl font-semibold">{section.title}</h2>
                        <Body project={project} part={section} />
                        {section.sub?.map((part) => (
                            <section key={part.title} aria-labelledby={headingId(part.title)} className="mt-10">
                                <h3 id={headingId(part.title)} className="mb-4 scroll-mt-8 text-lg font-semibold">{part.title}</h3>
                                <Body project={project} part={part} />
                            </section>
                        ))}
                    </section>
                ))}
            </div>
        </div>
    );
}

export default function ArticleLayout({ project }: { project: Project }) {
    const sections = writeups[project.slug];
    const next = projects[(projects.indexOf(project) + 1) % projects.length];

    return (
        <>
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl px-6 pt-8 pb-32 sm:px-8 lg:px-24 lg:pt-12">
                <article>
                    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
                        <header>
                            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{project.title}</h1>
                            <p className={`mt-4 max-w-2xl text-pretty leading-relaxed text-zinc-300 ${sections ? "text-lg" : ""}`}>{sections ? project.summary : project.description}</p>
                            <p className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm">
                                <span className="text-zinc-500">{project.year}</span>
                                {project.links.map((link) => <TextLink key={link.href} href={link.href}>{link.label}</TextLink>)}
                            </p>
                        </header>
                        {/* The running simulator needs the full width. */}
                        <div className="has-[iframe]:lg:col-span-full">
                            {project.slug === "vcpu" ? <Simulator /> : <ProjectImage project={project} eager sizes="(min-width: 1280px) 624px, (min-width: 1024px) 55vw, calc(100vw - 48px)" />}
                        </div>
                    </div>
                    {sections && <Writeup project={project} sections={sections} />}
                </article>

                <nav aria-label="Next project" className={`mt-24 max-w-2xl ${sections ? "lg:ml-64" : ""}`}>
                    <h2 className="mb-5 text-xl font-semibold">next:</h2>
                    {sections ? <ProjectCard project={next} /> : <ProjectRow project={next} />}
                    <p className="mt-10"><TextLink href="/projects">all projects</TextLink></p>
                </nav>
            </main>
        </>
    );
}
