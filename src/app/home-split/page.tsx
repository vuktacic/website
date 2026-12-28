import Bottom from "@/components/bottom";
import { Bio, CurrentRole } from "@/components/profile";
import { ProjectCard } from "@/components/project-parts";
import SiteHeader from "@/components/site-header";
import Name from "@/components/svg/name";
import TextLink from "@/components/text-link";
import { selected } from "@/content/projects";

/** Home, variant 3. The current two-column layout, with work where the timeline was. */
export default function HomeSplit() {
    return (
        <>
            <SiteHeader home />
            <main className="mx-auto grid w-full max-w-7xl gap-x-20 gap-y-14 px-6 pt-10 sm:px-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:px-24 lg:pt-14">
                <div className="lg:sticky lg:top-14 lg:self-start">
                    <div className="mb-5 h-12 w-fit"><Name /></div>
                    <Bio />
                    <div className="mt-6"><CurrentRole /></div>
                    <p className="mt-10 flex flex-wrap gap-x-10 gap-y-3 lg:flex-col">
                        <TextLink href="/projects" className="w-fit">all projects</TextLink>
                        <TextLink href="/about" className="w-fit">everything i&apos;ve done since 2023</TextLink>
                    </p>
                </div>
                <ul aria-label="Selected projects" className="space-y-16">
                    {selected.map((project, index) => <li key={project.slug}><ProjectCard project={project} size="large" eager={index < 2} /></li>)}
                </ul>
            </main>
            <Bottom />
        </>
    );
}
