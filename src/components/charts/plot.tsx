"use client";

import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LabelContext } from "./label";
import { MotionContext, clamp, useStill } from "./motion";
import { axisName, equalDomains, scaleOf, textWidth, ticksOf, type Axis, type Scale } from "./scale";
import { rule, text, time } from "./tokens";

type Tick = { value: number; label: string };

type PlotSpace = {
    width: number;
    height: number;
    /** Edges of the area marks are drawn in, in pixels. */
    left: number;
    right: number;
    top: number;
    bottom: number;
    x: Scale;
    y: Scale;
    xTicks: Tick[];
    yTicks: Tick[];
    xName?: string;
    yName?: string;
    /** Where HTML overlays such as the tooltip go. */
    overlay: HTMLElement | null;
};

const PlotContext = createContext<PlotSpace | null>(null);

/** Scales and edges of the plot around this component. */
export function usePlot() {
    const space = useContext(PlotContext);
    if (!space) throw new Error("This has to be inside a <Plot>.");
    return space;
}

/** Measures the room there is and passes on its width in pixels. */
export function Sized({ children }: { children: (width: number) => ReactNode }) {
    const box = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);

    useLayoutEffect(() => {
        const node = box.current;
        if (!node) return;
        const measure = () => setWidth(Math.floor(node.clientWidth));
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return <div ref={box} className="min-w-0">{width > 0 && children(width)}</div>;
}

type Range = Axis & { domain: [number, number] };

type PlotProps = {
    width: number;
    height: number;
    /** Leave an axis out when the marks place themselves, as bars do. */
    x?: Range;
    y?: Range;
    /** Room for labels outside the axes. Left and bottom are worked out from the ticks. */
    margin?: { top?: number; right?: number; bottom?: number; left?: number };
    /** Draws both axes to the same scale, for maps and paths. Widens whichever range has room to spare. */
    equal?: boolean;
    /** Milliseconds a change in the data takes. */
    change?: number;
    label?: string;
    children: ReactNode;
};

const UNIT: Range = { domain: [0, 1] };

/** The drawing area. Works out margins and scales, and starts the entrance once it is on screen. */
export default function Plot({ width, height, x = UNIT, y = UNIT, margin = {}, equal = false, change = time.change, label, children }: PlotProps) {
    const caption = useContext(LabelContext);
    const still = useStill();
    const frame = useRef<HTMLDivElement>(null);
    const [overlay, setOverlay] = useState<HTMLElement | null>(null);
    const [entered, setEntered] = useState(false);

    useLayoutEffect(() => {
        const node = frame.current;
        if (!node) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setEntered(true);
            observer.disconnect();
        }, { threshold: 0.35 });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    const top = margin.top ?? (y !== UNIT && axisName(y) ? 28 : 10);
    const bottom = height - (margin.bottom ?? (x === UNIT ? 4 : axisName(x) ? 42 : 24));
    const right = width - (margin.right ?? 1);
    const rows = clamp(Math.round((bottom - top) / 52), 2, 6);
    const besides = (domain: [number, number]) => {
        if (margin.left !== undefined || y === UNIT) return margin.left ?? 0;
        return Math.ceil(Math.max(0, ...ticksOf(scaleOf(y, domain, [bottom, top]), y, rows).map((tick) => textWidth(tick.label)))) + 10;
    };
    const fitted = (from: number) => (equal ? equalDomains(x.domain, y.domain, right - from, bottom - top) : [x.domain, y.domain]);
    // The labels on the left take room from x, and with equal axes that changes y as well. So measure, then fit.
    const left = besides(fitted(0)[1]);
    const [xDomain, yDomain] = fitted(left);
    const yScale = scaleOf(y, yDomain, [bottom, top]);
    const yTicks = y === UNIT ? [] : ticksOf(yScale, y, rows);
    const xScale = scaleOf(x, xDomain, [left, right]);
    const xTicks = x === UNIT ? [] : ticksOf(xScale, x, clamp(Math.round((right - left) / 84), 2, 8));

    const motion = useMemo(() => ({ entered, still, basis: `${width}x${height}`, change }), [entered, still, width, height, change]);
    const space = { width, height, left, right, top, bottom, x: xScale, y: yScale, xTicks, yTicks, xName: x === UNIT ? undefined : axisName(x), yName: y === UNIT ? undefined : axisName(y), overlay };

    return (
        <MotionContext value={motion}>
            <PlotContext value={space}>
                <div ref={frame} className="relative" style={{ height }}>
                    {/* Sideways drags read the plot and vertical ones scroll. Chrome ignores this on shapes, so it goes on the svg. */}
                    <svg role="group" aria-label={label ?? caption} width={width} height={height} className="block touch-pan-y touch-pinch-zoom select-none overflow-visible [text-rendering:geometricPrecision]">{children}</svg>
                    <div ref={setOverlay} className="pointer-events-none absolute inset-0" />
                </div>
            </PlotContext>
        </MotionContext>
    );
}

/** Gridlines with values on the left, and the axis name above them. */
export function AxisY() {
    const { left, right, top, y, yTicks, yName } = usePlot();
    return (
        <g>
            {yTicks.map(({ value, label }) => (
                <g key={value} transform={`translate(0 ${Math.round(y(value)) + 0.5})`}>
                    <line x1={left} x2={right} className={rule.grid} />
                    <text x={left - 10} dy="0.32em" textAnchor="end" className={text.tick}>{label}</text>
                </g>
            ))}
            {yName && <text x={0} y={top - 16} className={text.tick}>{yName}</text>}
        </g>
    );
}

/** The bottom rule with ticks. `grid` adds vertical lines, for plots read in both directions. */
export function AxisX({ grid = false }: { grid?: boolean }) {
    const { left, right, top, bottom, width, x, xTicks, xName } = usePlot();
    return (
        <g>
            {xTicks.map(({ value, label }) => {
                const at = Math.round(x(value)) + 0.5;
                const half = textWidth(label) / 2;
                return (
                    <g key={value}>
                        {grid && <line x1={at} x2={at} y1={top} y2={bottom} className={rule.grid} />}
                        <line x1={at} x2={at} y1={bottom} y2={bottom + 4} className={rule.axis} />
                        <text x={clamp(at, half, width - half)} y={bottom + 18} textAnchor="middle" className={text.tick}>{label}</text>
                    </g>
                );
            })}
            <line x1={left} x2={right} y1={bottom + 0.5} y2={bottom + 0.5} className={rule.axis} />
            {xName && <text x={right} y={bottom + 36} textAnchor="end" className={text.tick}>{xName}</text>}
        </g>
    );
}
