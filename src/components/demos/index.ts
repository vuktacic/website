import type { ComponentType } from "react";

/**
 * Interactive demos for writeups. Add one here, then use it with `<Demo name="..." caption="..." />`.
 * Each loads only when the reader gets near it.
 *
 *     opcodes: lazy(() => import("./opcodes")),  (`lazy` is from "react")
 */
export const demos: Record<string, ComponentType | undefined> = {};
