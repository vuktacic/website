"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
    { name: "home", pages: [["/", "index"], ["/home-gallery", "gallery"], ["/home-split", "split"]] },
    { name: "projects", pages: [["/projects", "list"], ["/projects/gallery", "gallery"]] },
    { name: "tiers", pages: [["/projects/wind-tunnel", "short"], ["/projects/vcpu", "case study"], ["/projects/vdar", "investigation"]] },
    { name: "about", pages: [["/about", "about"]] },
] as const;

/** Prototype only. Delete this and its use in layout.tsx once a direction is picked. */
export default function PrototypeSwitcher() {
    const pathname = usePathname().replace(/(.)\/$/, "$1");

    return (
        <nav aria-label="Prototype pages" className="fixed inset-x-0 bottom-0 z-50 overflow-x-auto border-t border-zinc-800 bg-zinc-950 text-xs">
            <ul className="mx-auto flex w-max items-center gap-6 px-6 py-2.5">
                {groups.map((group) => (
                    <li key={group.name} className="flex items-center gap-1">
                        {group.pages.length > 1 && <span className="mr-1 text-zinc-500">{group.name}</span>}
                        {group.pages.map(([href, label]) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={pathname === href ? "page" : undefined}
                                className="px-2 py-1 text-zinc-300 hover:text-[#ffa1ad] aria-[current=page]:bg-white aria-[current=page]:text-zinc-950"
                            >
                                {label}
                            </Link>
                        ))}
                    </li>
                ))}
            </ul>
        </nav>
    );
}
