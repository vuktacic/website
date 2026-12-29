"use client";

import { bin } from "d3-array";
import { useState } from "react";
import { Legend } from "../controls";
import { Inspect, Tooltip } from "../inspect";
import { Area, Bars, Line, type Bar, type Spot } from "../marks";
import { Notes, type Annotation } from "../notes";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { domainOf, formatter, scaleOf, type Axis } from "../scale";
import { COMPACT, colorsOf } from "../tokens";

export type HistogramChartProps = {
    /** Raw readings. The chart does the counting. */
    data: { name: string; values: number[]; color?: string; quiet?: boolean }[];
    x?: Axis;
    /** About how many bins to use. The edges land on round numbers. */
    bins?: number;
    /** Shows each bin as a share of its group, for groups of different sizes. */
    share?: boolean;
    height?: number;
    notes?: Annotation[];
    label?: string;
};

type Group = { name: string; color: string; heights: number[] };

/** How readings are spread out. One group is solid bars, and several are outlines so they can overlap. */
export default function HistogramChart({ data, x = {}, bins = 24, share = false, height, notes, label }: HistogramChartProps) {
    const colors = colorsOf(data);
    const domain = domainOf(x, data.flatMap(({ values }) => values));
    // Every group is counted into the same bins, or their heights couldn't be compared.
    const edges = scaleOf(x, domain, [0, 1]).ticks(bins).filter((edge) => edge > domain[0] && edge < domain[1]);
    const count = bin().domain(domain).thresholds(edges);
    const cuts = [domain[0], ...edges, domain[1]];
    const groups = data.map(({ name, values }, i): Group => ({ name, color: colors[i], heights: count(values).map(({ length }) => (share ? length / values.length : length)) }));
    const xAxis = { ...x, domain };
    const yAxis: Axis & { domain: [number, number] } = share ? { label: "share", format: ".0%", domain: [0, 1] } : { label: "count", domain: [0, 1] };
    yAxis.domain = domainOf({ zero: true }, groups.flatMap(({ heights }) => heights));

    return (
        <Sized>
            {(width) => (
                <>
                    {data.length > 1 && <Legend keys={groups} />}
                    <Plot width={width} height={height ?? (width < COMPACT ? 240 : 300)} x={xAxis} y={yAxis} label={label}>
                        <Marks groups={groups} cuts={cuts} notes={notes} writeX={formatter(x, domain)} writeY={share ? formatter({ format: ".1%" }, [0, 1]) : String} />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

function Marks({ groups, cuts, notes, writeX, writeY }: { groups: Group[]; cuts: number[]; notes?: Annotation[]; writeX: (value: number) => string; writeY: (value: number) => string }) {
    const { x, y, top, bottom } = usePlot();
    const [active, setActive] = useState<number | null>(null);
    const floor = y(0);
    const solo = groups.length === 1;
    // From the first bin with anything in it to the last, so outlines don't trail along the axis.
    const steps = ({ heights }: Group): Spot[] => {
        const [first, last] = [heights.findIndex(Boolean), heights.findLastIndex(Boolean)];
        const tops = heights.slice(first, last + 1).flatMap((value, i): Spot[] => [[x(cuts[first + i]), y(value)], [x(cuts[first + i + 1]), y(value)]]);
        return [[x(cuts[first]), floor], ...tops, [x(cuts[last + 1]), floor]];
    };

    const range = (i: number) => `${writeX(cuts[i])} to ${writeX(cuts[i + 1])}`;
    const rows = (i: number) => groups.map(({ name, color, heights }) => ({ name, color: solo ? undefined : color, value: writeY(heights[i]) }));
    const stops = groups[0].heights.map((_, i) => ({ x: (x(cuts[i]) + x(cuts[i + 1])) / 2 }));

    return (
        <>
            <AxisY />
            <Notes notes={notes} layer="under" />
            {active !== null && <rect x={x(cuts[active])} y={top} width={x(cuts[active + 1]) - x(cuts[active])} height={bottom - top} className="fill-zinc-400/10" />}
            {solo
                ? <Bars from="bottom" bars={groups[0].heights.map((value, i): Bar => ({ x: x(cuts[i]) + 0.5, y: y(value), width: Math.max(1, x(cuts[i + 1]) - x(cuts[i]) - 1), height: floor - y(value), color: groups[0].color }))} />
                : groups.map((group) => (
                    <g key={group.name}>
                        <Area points={steps(group).map(([a, b]) => [a, floor, b])} color={group.color} opacity={0.16} />
                        <Line points={steps(group)} color={group.color} width={1.5} />
                    </g>
                ))}
            <AxisX />
            <Notes notes={notes} layer="over" />
            {active !== null && <Tooltip x={stops[active].x} title={range(active)} rows={rows(active)} />}
            <Inspect stops={stops} active={active} onPick={setActive} label="Bins, lowest to highest" describe={(i) => `${range(i)}: ${rows(i).map(({ name, value }) => `${name} ${value}`).join(", ")}`} />
        </>
    );
}
