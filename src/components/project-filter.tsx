"use client";

import { useState } from "react";
import { disciplines, projects, type Discipline } from "@/content/projects";
import { ProjectCard } from "./project-parts";

/** Disciplines with nothing in them yet stay hidden. */
const used = disciplines.filter((discipline) => projects.some((project) => project.disciplines.includes(discipline)));

/** Categories up top, pictures below. */
export default function ProjectGallery() {
    const [active, setActive] = useState<Discipline | null>(null);
    const shown = active ? projects.filter((project) => project.disciplines.includes(active)) : projects;

    return (
        <>
            <div role="group" aria-label="Filter by discipline" className="flex flex-wrap gap-x-5 gap-y-1">
                {[null, ...used].map((discipline) => (
                    <button
                        key={discipline ?? "all"}
                        type="button"
                        aria-pressed={active === discipline}
                        onClick={() => setActive(discipline)}
                        className="warm cursor-pointer py-2 text-zinc-500 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-pink-300"
                    >
                        {discipline ?? "all"}
                    </button>
                ))}
            </div>
            <p className="sr-only" role="status">{shown.length} projects</p>
            <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2">
                {shown.map((project, index) => <li key={project.slug}><ProjectCard project={project} links eager={index < 4} /></li>)}
            </ul>
        </>
    );
}
