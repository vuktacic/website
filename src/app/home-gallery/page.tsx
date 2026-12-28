import Bottom from "@/components/bottom";
import { Bio } from "@/components/profile";
import { ProjectCard } from "@/components/project-parts";
import SiteHeader from "@/components/site-header";
import Name from "@/components/svg/name";
import TextLink from "@/components/text-link";
import { selected } from "@/content/projects";

/** Home, variant 2. Visual: pictures start right under the intro. */
export default function HomeGallery() {
    return (
        <>
            <SiteHeader home />
            <main className="mx-auto w-full max-w-7xl px-6 pt-10 sm:px-8 lg:px-24">
                <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
                    <div className="h-12 w-fit"><Name /></div>
                    <Bio />
                </div>

                <section aria-label="Selected projects" className="mt-10">
                    <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2">
                        {selected.map((project, index) => <li key={project.slug}><ProjectCard project={project} eager={index < 4} /></li>)}
                    </ul>
                </section>

                <p className="mt-16 flex flex-wrap gap-x-10 gap-y-3">
                    <TextLink href="/projects/gallery">all projects</TextLink>
                    <TextLink href="/about">everything i&apos;ve done since 2023</TextLink>
                </p>
            </main>
            <Bottom />
        </>
    );
}
