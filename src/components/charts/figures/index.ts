import { lazy, type ComponentType } from "react";

/**
 * Custom figures for writeups. Add one here, then use it with `<Chart name="..." caption="..." />`.
 * Each loads only when the reader gets near it. ../README.md explains how to build one.
 */
export const figures: Record<string, ComponentType | undefined> = {
    // Synthetic data, only used on the internal page at /charts.
    "example-gps": lazy(() => import("./examples/gps")),
    "example-motion": lazy(() => import("./examples/motion")),
    "example-sampling": lazy(() => import("./examples/sampling")),
};
