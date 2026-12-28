"use client";

import type { ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

export default function SmoothScroll({ children }: { children: ReactNode }) {
    return (
        <ReactLenis root options={{
            duration: 2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            syncTouch: true,
            wheelMultiplier: 0.5,
            touchMultiplier: 1,
            anchors: { offset: -32 },
        }}>
            {children}
        </ReactLenis>
    );
}
