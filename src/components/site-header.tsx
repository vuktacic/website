"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Socials } from "./profile";

const pages = [
    { href: "/projects", label: "projects" },
];

/** `home` leaves out the name, and the icons on wide screens, because the page has its own. */
export default function SiteHeader({ home = false }: { home?: boolean }) {
    const pathname = usePathname();

    return (
        <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 px-6 sm:gap-x-6 pt-6 sm:px-8 lg:px-24 lg:pt-10">
            {!home && <Link href="/" className="warm text-lg sm:mr-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-300">Vuk Tacic</Link>}
            <nav aria-label="Main" className="flex h-11 items-center gap-4 sm:gap-5">
                {pages.map((page) => (
                    <Link
                        key={page.href}
                        href={page.href}
                        aria-current={pathname.startsWith(page.href) ? "page" : undefined}
                        className="warm text-zinc-400 aria-[current=page]:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-300"
                    >
                        {page.label}
                    </Link>
                ))}
            </nav>
            <div className={`-mr-2.5 ml-auto ${home ? "lg:hidden" : ""}`}><Socials size={20} /></div>
        </header>
    );
}
