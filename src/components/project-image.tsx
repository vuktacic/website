"use client";

import { useSyncExternalStore } from "react";
import type { Project } from "@/content/projects";

function subscribe(onChange: () => void) {
    const query = window.matchMedia("(prefers-reduced-motion: no-preference)");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

const allowsMotion = () => window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

type ProjectImageProps = { project: Project; sizes: string; eager?: boolean; still?: boolean; className?: string };

export default function ProjectImage({ project, sizes, eager = false, still = false, className = "" }: ProjectImageProps) {
    const motion = useSyncExternalStore(subscribe, allowsMotion, () => false);
    const classes = `frame aspect-video w-full bg-zinc-900 object-cover ${className}`;

    if (project.video && motion && !still) {
        return <video src={project.video} poster={project.image} aria-label={project.alt} width="960" height="540" autoPlay loop muted playsInline preload="none" className={classes} />;
    }

    return (
        <img
            src={project.image}
            srcSet={`${project.image.replace(".webp", "-480.webp")} 480w, ${project.image} 960w`}
            sizes={sizes}
            alt={project.alt}
            width="960"
            height="540"
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className={classes}
        />
    );
}
