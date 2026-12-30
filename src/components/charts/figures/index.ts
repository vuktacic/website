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
    "gps-downsampling": lazy(() => import("./gps-downsampling")),
    "gps-velocity-chord": lazy(() => import("./gps-velocity-chord")),
    "gps-hermite": lazy(() => import("./gps-hermite")),
    "gps-training-example": lazy(() => import("./gps-training-example")),
    "gps-context-tradeoff": lazy(() => import("./gps-context-tradeoff")),
    "gps-grid-sweep": lazy(() => import("./gps-grid-sweep")),
    "gps-risk-capture": lazy(() => import("./gps-risk-capture")),
    "gps-test-results": lazy(() => import("./gps-test-results")),
    "gps-recovered-data": lazy(() => import("./gps-recovered-data")),
};
