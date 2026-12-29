"use client";

import { useEffect, useRef } from "react";

/** Silent looping video. Plays only while on screen, and only on request for readers who turned motion off. */
export default function Clip({ src, poster, alt, width, height }: { src: string; poster: string; alt: string; width: number; height: number }) {
    const video = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const element = video.current;
        if (!element) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            element.controls = true;
            return;
        }
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) element.play().catch(() => { element.controls = true; });
            else element.pause();
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return <video ref={video} src={src} poster={poster} aria-label={alt} width={width} height={height} loop muted playsInline preload="none" className="h-auto w-full" />;
}
