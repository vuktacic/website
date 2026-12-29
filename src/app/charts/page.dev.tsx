import type { Metadata } from "next";
import Writeup from "@/components/article/writeup";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = { title: "charts", robots: { index: false } };

/** Every chart type with made-up data. The name ends in `.dev.tsx`, so only the dev server and builds with INTERNAL_PAGES=1 have it. */
export default function ChartsPage() {
    return (
        <>
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl px-6 pt-8 pb-32 sm:px-8 lg:px-24 lg:pt-12">
                <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">charts</h1>
                <Writeup slug="_charts" />
            </main>
        </>
    );
}
