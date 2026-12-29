import type { Project } from "@/content/projects";
import ProjectImage from "../project-image";
import SiteHeader from "../site-header";
import SmartLink from "../smart-link";
import TextLink from "../text-link";
import ChipLink from "./chip-link";
import Writeup from "./writeup";

function Description({ project: { description, descriptionLink: link } }: { project: Project }) {
    if (!link) return description;
    return <>{description.slice(0, -link.label.length)}<SmartLink href={link.href} className="underline underline-offset-2 transition-colors duration-300 hover:text-[#ffa1ad]">{link.label}</SmartLink></>;
}

export default function ArticleLayout({ project }: { project: Project }) {
    return (
        <>
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl px-6 pt-8 pb-32 sm:px-8 lg:px-24 lg:pt-12">
                <article>
                    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
                        <header>
                            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{project.title}</h1>
                            <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-zinc-300"><Description project={project} /></p>
                            <p className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm">
                                <span className="text-zinc-500">{project.year}</span>
                                {project.links.map((link) => <TextLink key={link.href} href={link.href}>{link.label}</TextLink>)}
                            </p>
                        </header>
                        {project.slug === "vcpu" ? <ChipLink /> : <ProjectImage project={project} eager sizes="(min-width: 1280px) 624px, (min-width: 1024px) 55vw, calc(100vw - 48px)" />}
                    </div>
                    <Writeup slug={project.slug} />
                </article>
            </main>
        </>
    );
}
