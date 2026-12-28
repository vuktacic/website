import type { Metadata } from "next";
import Bottom from "@/components/bottom";
import ProjectGallery from "@/components/project-filter";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = { title: "projects | Vuk Tacic" };

/** Archive, variant 2. Pictures with discipline filters. */
export default function ProjectGalleryPage() {
    return (
        <>
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl px-6 pt-12 sm:px-8 lg:px-24 lg:pt-20">
                <h1 className="mb-6 text-4xl font-semibold sm:text-5xl">projects</h1>
                <ProjectGallery />
            </main>
            <Bottom />
        </>
    );
}
