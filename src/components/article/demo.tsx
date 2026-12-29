"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { demos } from "../demos";

type DemoProps = { caption: string; /** Space held open while it loads, in pixels. */ height?: number } & ({ name: string; src?: never } | { src: string; name?: never });

/** Shared frame for interactive pieces: one from `demos`, or another page by `src`. */
export default function Demo({ name, src, caption, height = 320 }: DemoProps) {
    const frame = useRef<HTMLDivElement>(null);
    const [near, setNear] = useState(false);
    const Piece = name === undefined ? undefined : demos[name];
    if (!src && !Piece) throw new Error(`No demo called "${name}". Add it to src/components/demos/index.ts.`);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setNear(true);
            observer.disconnect();
        }, { rootMargin: "400px" });
        if (frame.current) observer.observe(frame.current);
        return () => observer.disconnect();
    }, []);

    return (
        <figure className="mt-8">
            <div ref={frame} className="border border-zinc-800 bg-zinc-900/50" style={{ minHeight: height }}>
                {near && src && <iframe src={src} title={caption} className="block w-full" style={{ height }} />}
                {near && Piece && <Suspense><Piece /></Suspense>}
            </div>
            <figcaption className="mt-2.5 text-sm text-zinc-400">{caption}</figcaption>
        </figure>
    );
}
