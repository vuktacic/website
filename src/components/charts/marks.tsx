"use client";

import { area, curveCatmullRom, curveLinear, curveMonotoneX, curveStepAfter, line } from "d3-shape";
import { clamp, useMorph } from "./motion";
import { usePlot } from "./plot";
import { accent, surface } from "./tokens";

/** Marks take positions in pixels, so a figure can place them with any scale. NaN leaves a gap. */
export type Spot = [x: number, y: number];

const curves = {
    linear: curveLinear,
    /** Smooth over time, without overshooting the data. */
    smooth: curveMonotoneX,
    step: curveStepAfter,
    /** Smooth in any direction, for paths across a map. */
    path: curveCatmullRom,
};
export type Curve = keyof typeof curves;

/** Reads a shape with another number of points at the positions of the new one. */
function resample(from: number[], count: number, size: number) {
    const old = from.length / size;
    return Array.from({ length: count * size }, (_, k) => {
        const at = count > 1 ? (Math.floor(k / size) / (count - 1)) * (old - 1) : 0;
        const a = Math.floor(at);
        const b = Math.min(old - 1, a + 1);
        const slot = k % size;
        return from[a * size + slot] + (from[b * size + slot] - from[a * size + slot]) * (at - a);
    });
}

/** The first number of a line or area is how much of it is drawn, 0 to 1. The rest are its points. */
const fitTo = (size: number) => (from: number[], to: number[]) => (from.length > 1 ? [from[0], ...resample(from.slice(1), (to.length - 1) / size, size)] : [from[0], ...to.slice(1)]);

const group = (values: number[], size: number) => Array.from({ length: (values.length - 1) / size }, (_, i) => values.slice(1 + i * size, 1 + (i + 1) * size));

type LineProps = { points: Spot[]; color?: string; width?: number; curve?: Curve; dash?: string; opacity?: number };

/** Draws itself from its first point to its last. */
export function Line({ points, color = accent, width = 1.75, curve = "linear", dash, opacity = 1 }: LineProps) {
    const shape = line<number[]>((p) => p[0], (p) => p[1]).defined((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])).curve(curves[curve]);
    const values = [1, ...points.flat()];

    const ref = useMorph<SVGPathElement>(values, {
        start: [0, ...points.flat()],
        fit: fitTo(2),
        apply: (path, [drawn, ...rest]) => {
            path.setAttribute("d", shape(group([drawn, ...rest], 2)) ?? "");
            // A dashed line can't also use dashes to draw itself, so it fades in.
            const drawing = drawn < 1 && !dash;
            path.style.opacity = String(drawing ? (drawn > 0 ? 1 : 0) : drawn);
            if (drawing) path.setAttribute("pathLength", "1");
            else path.removeAttribute("pathLength");
            path.style.strokeDasharray = drawing ? `${drawn} 1` : dash ?? "";
        },
    });

    return <g opacity={opacity} className="transition-opacity duration-300"><path ref={ref} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" /></g>;
}

type AreaProps = { points: [x: number, from: number, to: number][]; color?: string; curve?: Curve; opacity?: number };

/** A light wash between two edges, for the space under a line or a range around one. */
export function Area({ points, color = accent, curve = "linear", opacity = 0.12 }: AreaProps) {
    const shape = area<number[]>().x((p) => p[0]).y0((p) => p[1]).y1((p) => p[2]).defined((p) => p.every(Number.isFinite)).curve(curves[curve]);

    const ref = useMorph<SVGPathElement>([1, ...points.flat()], {
        start: [0, ...points.flat()],
        fit: fitTo(3),
        apply: (path, values) => {
            path.setAttribute("d", shape(group(values, 3)) ?? "");
            path.style.opacity = String(values[0]);
        },
    });

    return <g opacity={opacity} className="transition-opacity duration-300"><path ref={ref} fill={color} /></g>;
}

type PointsProps = { points: Spot[]; color?: string; radius?: number; opacity?: number; hollow?: boolean; /** A gap in the page colour, so points stay apart from what they cross. */ ring?: boolean };

/** Dots that open from left to right. */
export function Points({ points, color = accent, radius = 3, opacity = 1, hollow = false, ring = false }: PointsProps) {
    const { left, right } = usePlot();

    const ref = useMorph<SVGGElement>(points.flatMap(([x, y]) => [x, y, radius]), {
        start: points.flatMap(([x, y]) => [x, y, 0]),
        lag: (i) => clamp((points[Math.floor(i / 3)][0] - left) / (right - left)),
        apply: (node, values) => {
            Array.from(node.children).forEach((dot, i) => {
                dot.setAttribute("cx", String(values[i * 3]));
                dot.setAttribute("cy", String(values[i * 3 + 1]));
                dot.setAttribute("r", String(Math.max(0, values[i * 3 + 2])));
            });
        },
    });

    return (
        <g ref={ref} opacity={opacity} fill={hollow ? surface : color} stroke={hollow ? color : ring ? surface : "none"} strokeWidth={hollow ? 1.5 : 3} className="transition-opacity duration-300 [paint-order:stroke]">
            {points.map((_, i) => <circle key={i} />)}
        </g>
    );
}

export type Bar = { x: number; y: number; width: number; height: number; color?: string; opacity?: number };

/** Bars that grow from their baseline: `left` for rows, `bottom` for columns. */
export function Bars({ bars, from }: { bars: Bar[]; from: "left" | "bottom" }) {
    const { left, right, top, bottom } = usePlot();
    const rows = from === "left";

    const ref = useMorph<SVGGElement>(bars.flatMap((bar) => [bar.x, bar.y, bar.width, bar.height]), {
        start: bars.flatMap((bar) => (rows ? [left, bar.y, 0, bar.height] : [bar.x, bottom, bar.width, 0])),
        lag: (i) => {
            const bar = bars[Math.floor(i / 4)];
            return clamp(rows ? (bar.y - top) / (bottom - top) : (bar.x - left) / (right - left));
        },
        apply: (node, values) => {
            Array.from(node.children).forEach((bar, i) => {
                ["x", "y", "width", "height"].forEach((name, k) => bar.setAttribute(name, String(k > 1 ? Math.max(0, values[i * 4 + k]) : values[i * 4 + k])));
            });
        },
    });

    return <g ref={ref}>{bars.map(({ color = accent, opacity = 1 }, i) => <rect key={i} fill={color} opacity={opacity} className="transition-[fill,opacity] duration-300" />)}</g>;
}
