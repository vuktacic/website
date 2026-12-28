import Bottom from "@/components/bottom";
import { Bio, CurrentRole } from "@/components/profile";
import { ProjectRow } from "@/components/project-parts";
import SiteHeader from "@/components/site-header";
import Name from "@/components/svg/name";
import TextLink from "@/components/text-link";
import { selected } from "@/content/projects";

/** Home, variant 1. Dense: the whole selection is readable without much scrolling. */
export default function HomeIndex() {
    return (
        <>
            <SiteHeader home />
            <main className="mx-auto w-full max-w-7xl px-6 pt-10 sm:px-8 lg:px-24 lg:pt-14">
                <div className="grid gap-x-24 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
                    <div>
                        <div className="mb-5 h-12 w-fit"><Name /></div>
                        <Bio />
                    </div>
                    <CurrentRole />
                </div>

                <section aria-labelledby="work" className="mt-12 lg:mt-14">
                    <h2 id="work" className="mb-3 text-xl font-semibold">things i&apos;ve built:</h2>
                    <ul className="-my-1">
                        {selected.map((project, index) => (
                            <li key={project.slug} className="border-t border-zinc-800/80">
                                <ProjectRow project={project} showYear={project.year !== selected[index - 1]?.year} eager={index < 4} />
                            </li>
                        ))}
                    </ul>
                </section>

                <p className="mt-10 flex flex-wrap gap-x-10 gap-y-3">
                    <TextLink href="/projects">all projects</TextLink>
                    <TextLink href="/about">everything i&apos;ve done since 2023</TextLink>
                </p>
            </main>
            <Bottom />
        </>
    );
}
