"use client";

import type { ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

export default function SmoothScroll({ children }: { children: ReactNode }) {
    return (
        <ReactLenis root options={{
            duration: 0.45,
            easing: (t) => 1 - Math.pow(1 - t, 4),
            syncTouch: false,
            wheelMultiplier: 1,
            touchMultiplier: 1,
            anchors: { offset: -32 },
        }}>
            {children}
        </ReactLenis>
    );
}
