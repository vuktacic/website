"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { socialLinks } from "@/content/profile";
import Icon from "./icon";

const pages = [
    { href: "/projects", label: "projects" },
    { href: "/about", label: "about" },
];

/** `home` leaves the name out, because the page already opens with it. Other pages drop the icons on phones, where they don't fit on one line. */
export default function SiteHeader({ home = false }: { home?: boolean }) {
    const pathname = usePathname();

    return (
        <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 px-6 sm:gap-x-6 pt-6 sm:px-8 lg:px-24 lg:pt-10">
            {!home && <Link href="/" className="warm text-lg sm:mr-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-300">Vuk Tacic</Link>}
            <nav aria-label="Main" className="flex gap-4 sm:gap-5">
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
            <div className={`-mr-2.5 ml-auto items-center ${home ? "flex" : "hidden sm:flex"}`}>
                {home && <span className="mr-3 hidden text-sm text-zinc-400 md:inline">vuktacic@student.ubc.ca</span>}
                {socialLinks.map((link) => <Icon key={link.alt} {...link} size={20} />)}
            </div>
        </header>
    );
}
