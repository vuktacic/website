"use client";

import { useEffect, useState } from "react";

export type Heading = { id: string; title: string };

/** Section list that follows the reader down the page. */
export default function Contents({ headings }: { headings: Heading[] }) {
    const [active, setActive] = useState(headings[0]?.id);

    useEffect(() => {
        const sections = headings.flatMap(({ id }) => document.getElementById(id) ?? []);
        const update = () => {
            const line = window.innerHeight * 0.3;
            const passed = sections.filter((section) => section.getBoundingClientRect().top <= line);
            setActive((passed.at(-1) ?? sections[0])?.id);
        };

        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, [headings]);

    return (
        <nav aria-label="On this page" className="sticky top-14 hidden self-start text-sm lg:block">
            <ol className="space-y-2">
                {headings.map(({ id, title }) => (
                    <li key={id}>
                        <a href={`#${id}`} aria-current={active === id ? "location" : undefined} className="warm text-zinc-500 aria-[current=location]:text-white focus-visible:outline-2 focus-visible:outline-pink-300">{title}</a>
                    </li>
                ))}
            </ol>
        </nav>
    );
}
