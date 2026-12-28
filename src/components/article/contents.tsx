"use client";

import { useEffect, useState } from "react";
import { headingId, type Section } from "@/content/sections";

function Entry({ title, active }: { title: string; active: boolean }) {
    return (
        <a href={`#${headingId(title)}`} aria-current={active ? "location" : undefined} className="warm relative block text-zinc-500 aria-[current=location]:text-white focus-visible:outline-2 focus-visible:outline-pink-300">
            {active && <span aria-hidden="true" className="absolute top-[0.45em] -left-4 size-1.5 rounded-full bg-current" />}
            {title}
        </a>
    );
}

/** Section list that follows the reader down the page, with subsections indented. */
export default function Contents({ sections }: { sections: Section[] }) {
    const [active, setActive] = useState(sections[0]?.title);

    useEffect(() => {
        const titles = sections.flatMap((section) => [section.title, ...(section.sub ?? []).map((part) => part.title)]);
        const update = () => {
            // Just below where a clicked heading lands.
            const line = 120;
            const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
            setActive(atEnd ? titles.at(-1) : titles.findLast((title) => (document.getElementById(headingId(title))?.getBoundingClientRect().top ?? Infinity) <= line) ?? titles[0]);
        };

        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, [sections]);

    return (
        <nav aria-label="On this page" className="sticky top-8 -ml-4 hidden max-h-[calc(100dvh-4rem)] self-start overflow-y-auto pl-4 text-sm lg:block">
            <ol className="space-y-3">
                {sections.map((section) => (
                    <li key={section.title}>
                        <Entry title={section.title} active={active === section.title} />
                        {section.sub && (
                            <ol className="mt-1.5 space-y-1.5 pl-4 text-[0.8125rem] leading-snug">
                                {section.sub.map((part) => <li key={part.title}><Entry title={part.title} active={active === part.title} /></li>)}
                            </ol>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
