import type { Metadata } from "next";
import Bottom from "@/components/bottom";
import { Bio, CurrentRole, PreviousRoles } from "@/components/profile";
import SiteHeader from "@/components/site-header";
import Timeline from "@/components/timeline";

export const metadata: Metadata = { title: "about | Vuk Tacic" };

export default function About() {
    return (
        <>
            <SiteHeader />
            <main className="mx-auto grid w-full max-w-7xl gap-x-24 gap-y-16 px-6 pt-12 sm:px-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:px-24 lg:pt-20">
                <div className="lg:sticky lg:top-14 lg:self-start">
                    <h1 className="mb-6 text-4xl font-semibold sm:text-5xl">about</h1>
                    <Bio />
                    <div className="mt-6 mb-8"><CurrentRole /></div>
                    <PreviousRoles />
                    <p className="mt-8 break-all text-sm text-zinc-400">vuktacic@student.ubc.ca</p>
                </div>
                <section aria-label="Timeline" className="lg:pt-2"><Timeline /></section>
            </main>
            <Bottom />
        </>
    );
}
