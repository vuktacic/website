import { outlines, projects, type Project } from "@/content/projects";
import { sections as projectSections, type Section } from "@/content/sections";
import ProjectImage from "../project-image";
import { ProjectCard } from "../project-parts";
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

function Slot({ label, className = "" }: { label: string; className?: string }) {
    return <div className={`flex items-center justify-center bg-zinc-900 text-sm text-zinc-500 ${className}`}>{label}</div>;
}

/** Page shell for all three tiers. Writeups replace the placeholders later. */
export default function ArticleLayout({ project }: { project: Project }) {
    const { tier } = project;
    const short = tier === "short";
    const real = projectSections[project.slug];
    const outline: Section[] = real ?? outlines[tier].map((title) => ({ title, blocks: [] }));
    const sections = outline.map((section, index) => ({ ...section, id: `section-${index + 1}` }));
    const next = projects[(projects.indexOf(project) + 1) % projects.length];

    return (
        <>
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl px-6 pt-8 pb-32 sm:px-8 lg:px-24 lg:pt-12">
                <article>
                    <div className={short ? "mx-auto max-w-2xl" : "grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center"}>
                        <header>
                            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{project.title}</h1>
                            <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-zinc-300">{project.summary}</p>
                            <p className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm">
                                <span className="text-zinc-500">{project.year}</span>
                                {project.links.map((link) => <TextLink key={link.href} href={link.href}>{link.label}</TextLink>)}
                            </p>
                        </header>
                        {/* The running simulator needs the full width. */}
                        <div className={short ? "mt-8" : "has-[iframe]:lg:col-span-full"}>
                            {project.slug === "vcpu" ? <Simulator /> : <ProjectImage project={project} eager sizes={short ? "(min-width: 768px) 672px, calc(100vw - 48px)" : "(min-width: 1280px) 624px, (min-width: 1024px) 55vw, calc(100vw - 48px)"} />}
                        </div>
                    </div>

                    <div className={short ? "mx-auto mt-10 max-w-2xl" : "mt-12 grid lg:grid-cols-[11rem_minmax(0,42rem)] lg:gap-x-12"}>
                        {!short && <Contents headings={sections} />}
                        <div className="min-w-0">
                            {tier === "case study" && <div className="grid gap-3 sm:grid-cols-2"><Slot label="role & team" className="h-20" /><Slot label="tools & timeline" className="h-20" /></div>}
                            {tier === "investigation" && <Slot label="key findings" className="h-36" />}
                            {short && <Lines count={4} />}
                            {sections.map(({ id, title, blocks }, index) => (
                                <section key={id} id={id} aria-labelledby={`${id}-title`} className="mt-14 scroll-mt-8">
                                    <h2 id={`${id}-title`} className="mb-5 text-2xl font-semibold">{title}</h2>
                                    {title === "resources"
                                        ? <p className="flex flex-wrap gap-x-6 gap-y-2">{project.links.map((link) => <TextLink key={link.href} href={link.href}>{link.label}</TextLink>)}</p>
                                        : <Lines count={short ? 4 : 6} />}
                                    {blocks.map((block, position) => <SectionBlock key={position} block={block} />)}
                                    {!real && index % 2 === 0 && <Slot label={tier === "investigation" ? "chart or figure" : "photo or cad"} className="mt-8 aspect-video" />}
                                </section>
                            ))}
                        </div>
                    </div>
                </article>

                <nav aria-label="Next project" className={`mt-24 ${short ? "mx-auto max-w-2xl" : "lg:ml-56 lg:max-w-2xl"}`}>
                    <h2 className="mb-5 text-xl font-semibold">next:</h2>
                    <ProjectCard project={next} />
                    <p className="mt-10"><TextLink href="/projects">all projects</TextLink></p>
                </nav>
            </main>
        </>
    );
}
