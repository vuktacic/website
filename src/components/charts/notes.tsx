"use client";

import { clamp } from "./motion";
import { usePlot } from "./plot";
import { textWidth } from "./scale";
import { accent, rule, text } from "./tokens";

type Range = [number, number];

/**
 * A note on a chart, in the chart's own units. What it has decides what it is:
 * `x` or `y` alone is a reference line, a range there is a highlighted region, both together point at one spot,
 * and `from` with `to` is a line between two places.
 */
export type Annotation = { label?: string; /** Which end of a horizontal line its name goes on. */ side?: "left" | "right" } & (
    | { x: number | Range; y?: undefined; from?: undefined; to?: undefined }
    | { y: number | Range; x?: undefined; from?: undefined; to?: undefined }
    | { x: number; y: number; from?: undefined; to?: undefined }
    | { from: Range; to: Range; x?: undefined; y?: undefined }
);

/** A dashed line across the plot at one value, named at its end. */
export function Reference({ x, y, label, side = "right" }: { x?: number; y?: number; label?: string; side?: "left" | "right" }) {
    const plot = usePlot();

    if (x !== undefined) {
        const at = Math.round(plot.x(x)) + 0.5;
        const flip = at + 8 + textWidth(label ?? "") > plot.width;
        return (
            <g>
                <line x1={at} x2={at} y1={plot.top} y2={plot.bottom} strokeDasharray="4 4" className={rule.reference} />
                {label && <text x={at + (flip ? -8 : 8)} y={plot.top + 10} textAnchor={flip ? "end" : "start"} className={text.note}>{label}</text>}
            </g>
        );
    }

    const at = Math.round(plot.y(y ?? 0)) + 0.5;
    return (
        <g>
            <line x1={plot.left} x2={plot.right} y1={at} y2={at} strokeDasharray="4 4" className={rule.reference} />
            {label && <text x={side === "left" ? plot.left + 8 : plot.right} y={at - 7} textAnchor={side === "left" ? "start" : "end"} className={text.note}>{label}</text>}
        </g>
    );
}

/** A highlighted region between two values. */
export function Region({ x, y, label }: { x?: Range; y?: Range; label?: string }) {
    const plot = usePlot();
    const [x0, x1] = x ? x.map((value) => clamp(plot.x(value), plot.left, plot.right)) : [plot.left, plot.right];
    const [y1, y0] = y ? y.map((value) => clamp(plot.y(value), plot.top, plot.bottom)) : [plot.bottom, plot.top];
    return (
        <g>
            <rect x={x0} y={y0} width={Math.max(0, x1 - x0)} height={Math.max(0, y1 - y0)} className="fill-zinc-400/10" />
            {label && <text x={x0 + 8} y={y0 + 16} className={text.note}>{label}</text>}
        </g>
    );
}

/** Names one spot, with a short leader so the text stays off the data. */
export function Callout({ x, y, label, color = accent, below = false }: { x: number; y: number; label?: string; color?: string; below?: boolean }) {
    const plot = usePlot();
    const [cx, cy] = [plot.x(x), plot.y(y)];
    const flip = cx + 14 + textWidth(label ?? "") > plot.width;
    const [dx, dy] = [flip ? -10 : 10, below ? 18 : -18];
    return (
        <g>
            <line x1={cx} y1={cy} x2={cx + dx} y2={cy + dy} className="stroke-zinc-500" />
            <circle cx={cx} cy={cy} r={3.5} fill={color} strokeWidth={3} className="stroke-zinc-950 [paint-order:stroke]" />
            {label && <text x={cx + dx + (flip ? -4 : 4)} y={cy + dy} dy="0.32em" textAnchor={flip ? "end" : "start"} className={text.note}>{label}</text>}
        </g>
    );
}

/** Regions belong under the data and lines over it, so charts draw notes twice, once per layer. */
export function Notes({ notes = [], layer }: { notes?: Annotation[]; layer: "under" | "over" }) {
    const plot = usePlot();
    return notes.map((note, i) => {
        const { x, y, label, side, from, to } = note;
        const region = Array.isArray(x) || Array.isArray(y);
        if (region !== (layer === "under")) return null;
        if (Array.isArray(x)) return <Region key={i} x={x} label={label} />;
        if (Array.isArray(y)) return <Region key={i} y={y} label={label} />;
        if (from && to) {
            const [x1, y1, x2, y2] = [plot.x(from[0]), plot.y(from[1]), plot.x(to[0]), plot.y(to[1])];
            return (
                <g key={i}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray="4 4" className={rule.reference} />
                    {label && <text x={x2} y={y2 + 24} textAnchor="end" className={text.note}>{label}</text>}
                </g>
            );
        }
        if (x !== undefined && y !== undefined) return <Callout key={i} x={x} y={y} label={label} />;
        return <Reference key={i} x={x} y={y} label={label} side={side} />;
    });
}

type End = { name: string; y: number; color: string };

/** Pushes names apart until none overlap, moving each as little as it can. */
export function spread(ends: number[], gap = 16) {
    const order = ends.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
    for (let round = 0; round < 20; round++) {
        for (let k = 1; k < order.length; k++) {
            const overlap = gap - (order[k].y - order[k - 1].y);
            if (overlap > 0.01) {
                order[k - 1].y -= overlap / 2;
                order[k].y += overlap / 2;
            }
        }
    }
    const placed = [...ends];
    for (const { y, i } of order) placed[i] = y;
    return placed;
}

/** Names lines where they end, in place of a legend. A short key joins each name to its line. */
export function EndLabels({ ends }: { ends: End[] }) {
    const { right } = usePlot();
    const placed = spread(ends.map((end) => end.y));
    return ends.map(({ name, y, color }, i) => (
        <g key={name}>
            <path d={`M${right + 3} ${y}L${right + 10} ${placed[i]}`} stroke={color} fill="none" />
            <text x={right + 15} y={placed[i]} dy="0.32em" className={text.note}>{name}</text>
        </g>
    ));
}
