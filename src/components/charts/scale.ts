import { extent } from "d3-array";
import { format } from "d3-format";
import { scaleLinear, scaleLog, type ScaleContinuousNumeric } from "d3-scale";

export type Axis = {
    /** Written once beside the axis, like "velocity". */
    label?: string;
    /** Follows values, like "m/s". */
    unit?: string;
    /** A d3-format pattern, like ".2f" or ".0%". By default there are as many decimals as the range needs. */
    format?: string;
    /** Fixed range. By default it fits the data. */
    domain?: [number, number];
    log?: boolean;
    /** Makes the range include 0. */
    zero?: boolean;
    /** Tick positions, when the automatic ones miss what matters. */
    ticks?: number[];
};

export type Scale = ScaleContinuousNumeric<number, number>;

export function scaleOf({ log }: Axis, domain: [number, number], range: [number, number]): Scale {
    return (log ? scaleLog() : scaleLinear()).domain(domain).range(range);
}

/** The range an axis covers for these values, with round ends unless `domain` fixes them. */
export function domainOf(axis: Axis, values: Iterable<number | null>, { round = true } = {}): [number, number] {
    if (axis.domain) return axis.domain;
    let [from = 0, to = 1] = extent(values, (value) => value ?? undefined);
    if (axis.zero && !axis.log) [from, to] = [Math.min(0, from), Math.max(0, to)];
    if (from === to) [from, to] = axis.log ? [from / 2, to * 2] : [from - 0.5, to + 0.5];
    if (!round) return [from, to];
    const [a, b] = scaleOf(axis, [from, to], [0, 1]).nice(5).domain();
    return [a, b];
}

/** Widens one range so a metre is as long across as it is up. */
export function equalDomains([x0, x1]: [number, number], [y0, y1]: [number, number], width: number, height: number): [[number, number], [number, number]] {
    const perPixel = Math.max((x1 - x0) / width, (y1 - y0) / height);
    const around = (from: number, to: number, pixels: number): [number, number] => {
        const middle = (from + to) / 2;
        const half = (perPixel * pixels) / 2;
        return [middle - half, middle + half];
    };
    return [around(x0, x1, width), around(y0, y1, height)];
}

/** Units that sit against the number. The rest get a space. */
const TIGHT = new Set(["%", "°", "x", "×"]);

/** Writes one value the way this axis does, with its unit: `12.40 m/s`. Whole `values` stay whole, like epochs. */
export function formatter({ format: pattern, unit }: Axis, [from, to]: [number, number], values: number[] = []) {
    const whole = values.length > 0 && values.every(Number.isInteger);
    const digits = whole ? 0 : Math.min(6, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(to - from) || 1))));
    const write = format(pattern ?? `,.${digits}f`);
    const suffix = unit ? (TIGHT.has(unit) ? unit : `\u00a0${unit}`) : "";
    return (value: number) => write(value) + suffix;
}

/** Tick values and how to write them. The unit goes on the axis name instead of every tick. */
export function ticksOf(scale: Scale, axis: Axis, count: number) {
    const log = axis.log;
    const values = axis.ticks ?? (log ? scale.ticks(count).filter((value) => Number.isInteger(Math.log10(value)) || spans(scale) < 2) : scale.ticks(count));
    // Ticks set by hand need as many decimals as the longest of them, or 0.25 would read 0.3.
    const decimals = Math.max(0, ...(axis.ticks ?? []).map((value) => String(value).split(".")[1]?.length ?? 0));
    const write = axis.format ? format(axis.format) : axis.ticks ? format(`,.${decimals}f`) : scale.tickFormat(count, log ? "~g" : undefined);
    return values.map((value) => ({ value, label: write(value) }));
}

const spans = (scale: Scale) => Math.log10(scale.domain()[1] / scale.domain()[0]);

export const axisName = ({ label, unit }: Axis) => (label && unit ? `${label} (${unit})` : label ?? unit);

let ruler: CanvasRenderingContext2D | null | undefined;

/** Width of text on a chart in pixels, for margins and labels that have to fit. */
export function textWidth(value: string, size = 12) {
    if (typeof document === "undefined") return value.length * size * 0.55;
    ruler ??= document.createElement("canvas").getContext("2d");
    if (!ruler) return value.length * size * 0.55;
    ruler.font = `${size}px ${getComputedStyle(document.body).fontFamily}`;
    return ruler.measureText(value).width;
}
