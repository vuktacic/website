"use client";

import { Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { Choice, Controls } from "./controls";
import { figures } from "./figures";
import { LabelContext } from "./label";
import { checkData, types, type ChartTypes } from "./types";

type Frame = {
    caption: string;
    /** What the figure shows, for screen readers, when the caption alone doesn't say. */
    alt?: string;
    /** Space held open until it loads, and the plot's height where that can be set. In pixels. */
    height?: number;
    /** Reaches into the empty right side on wide screens, like large pictures do. */
    wide?: boolean;
};

type Declared = { [T in keyof ChartTypes]: { type: T; name?: never } & Omit<ChartTypes[T], "data" | "label" | "height"> & ({ data: ChartTypes[T]["data"]; states?: never } | { data?: never; states: { name: string; data: ChartTypes[T]["data"] }[] }) }[keyof ChartTypes];

type ChartProps = Frame & (Declared | { name: string; type?: never });

/** A chart in a writeup: either a `type` with its data, or a custom figure from `figures` by `name`. */
export default function Chart({ caption, alt, height, wide = false, name, type, ...rest }: ChartProps) {
    const frame = useRef<HTMLDivElement>(null);
    const [near, setNear] = useState(false);
    const Piece = name === undefined ? undefined : figures[name];
    if (name !== undefined && !Piece) throw new Error(`No figure called "${name}". Add it to src/components/charts/figures/index.ts.`);

    const { states, ...spec } = rest as { states?: { name: string; data: unknown }[]; data?: unknown };
    if (name === undefined) {
        if (states) states.forEach((state) => checkData(String(type), state.data));
        else checkData(String(type), spec.data);
    }

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setNear(true);
            observer.disconnect();
        }, { rootMargin: "400px" });
        if (frame.current) observer.observe(frame.current);
        return () => observer.disconnect();
    }, []);

    const room = <div style={{ height: height ?? 300 }} />;

    return (
        <figure className={`mt-8 ${wide ? "xl:-mr-52" : ""}`}>
            <div ref={frame}>
                {!near ? room : (
                    <LabelContext value={alt ?? caption}>
                        <Suspense fallback={room}>{Piece ? <Piece /> : <Declaration type={type!} spec={{ ...spec, height }} states={states} />}</Suspense>
                    </LabelContext>
                )}
            </div>
            <figcaption className="mt-2.5 text-sm text-zinc-400">{caption}</figcaption>
        </figure>
    );
}

/** With `states`, the reader picks a dataset and the marks move from one to the other. */
function Declaration({ type, spec, states }: { type: keyof ChartTypes; spec: Record<string, unknown>; states?: { name: string; data: unknown }[] }) {
    const [picked, setPicked] = useState(states?.[0].name ?? "");
    // The types were matched to each other in ChartProps, and the data was checked above.
    const Type = types[type] as ComponentType<Record<string, unknown>>;
    if (!states) return <Type {...spec} />;

    return (
        <>
            <Controls><Choice label="Dataset" options={states.map((state) => state.name)} value={picked} onChange={setPicked} /></Controls>
            <Type {...spec} data={states.find((state) => state.name === picked)?.data} />
        </>
    );
}
