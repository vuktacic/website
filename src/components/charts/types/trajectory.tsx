"use client";

import { useState } from "react";
import { Legend } from "../controls";
import { Inspect, Tooltip } from "../inspect";
import { Line, type Spot } from "../marks";
import { Callout, Notes, type Annotation } from "../notes";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { domainOf, formatter, type Axis } from "../scale";
import { COMPACT, colorsOf } from "../tokens";

export type Path = { name: string; points: [x: number, y: number][]; color?: string; quiet?: boolean; dash?: boolean };

export type TrajectoryChartProps = {
    data: Path[];
    x?: Axis;
    y?: Axis;
    height?: number;
    /** Names for the first and last place. */
    ends?: [start: string, end: string];
    notes?: Annotation[];
    label?: string;
};

/** Paths across a plane, drawn to the same scale both ways so shapes and angles are true. */
export default function TrajectoryChart({ data, x = {}, y = {}, height, label, ends, notes }: TrajectoryChartProps) {
    const colors = colorsOf(data);
    const padded = ([from, to]: [number, number]): [number, number] => [from - (to - from) * 0.05, to + (to - from) * 0.05];
    const xAxis = { ...x, domain: padded(domainOf(x, data.flatMap(({ points }) => points.map(([at]) => at)), { round: false })) };
    const yAxis = { ...y, domain: padded(domainOf(y, data.flatMap(({ points }) => points.map(([, up]) => up)), { round: false })) };

    return (
        <Sized>
            {(width) => (
                <>
                    {data.length > 1 && <Legend keys={data.map(({ name }, i) => ({ name, color: colors[i] }))} />}
                    <Plot equal width={width} height={height ?? (width < COMPACT ? 300 : 400)} x={xAxis} y={yAxis} label={label}>
                        <Marks data={data} colors={colors} xAxis={xAxis} yAxis={yAxis} ends={ends} notes={notes} />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

type MarksProps = Pick<TrajectoryChartProps, "data" | "ends" | "notes"> & { colors: string[]; xAxis: Axis & { domain: [number, number] }; yAxis: Axis & { domain: [number, number] } };

function Marks({ data, colors, xAxis, yAxis, ends, notes }: MarksProps) {
    const { x, y } = usePlot();
    const [active, setActive] = useState<number | null>(null);
    const spots = data.map(({ points }) => points.map(([a, b]): Spot => [x(a), y(b)]));

    // The subject is inspected: the first path that isn't there for context.
    const main = Math.max(0, data.findIndex((path) => !path.quiet));
    const { points } = data[main];
    const read = (i: number) => [{ name: xAxis.label ?? "x", value: formatter(xAxis, xAxis.domain)(points[i][0]) }, { name: yAxis.label ?? "y", value: formatter(yAxis, yAxis.domain)(points[i][1]) }];
    const spot = active === null ? undefined : spots[main][active];

    return (
        <>
            <AxisY />
            <Notes notes={notes} layer="under" />
            <AxisX grid />
            {data.map((path, i) => <Line key={path.name} points={spots[i]} color={colors[i]} curve="path" dash={path.dash ? "5 4" : undefined} />)}
            <Notes notes={notes} layer="over" />
            {ends && <Callout x={points[0][0]} y={points[0][1]} label={ends[0]} color={colors[main]} />}
            {ends && <Callout x={points[points.length - 1][0]} y={points[points.length - 1][1]} label={ends[1]} color={colors[main]} below />}
            {spot && <Spotlight at={spot} color={colors[main]} />}
            {spot && <Tooltip x={spot[0]} y={spot[1]} rows={read(active!)} />}
            <Inspect stops={spots[main].map(([a, b]) => ({ x: a, y: b }))} active={active} onPick={setActive} label={`Along ${data[main].name}`} describe={(i) => read(i).map(({ name, value }) => `${name} ${value}`).join(", ")} />
        </>
    );
}

export function Spotlight({ at: [cx, cy], color }: { at: Spot; color: string }) {
    return <circle cx={cx} cy={cy} r={4.5} fill={color} strokeWidth={4} className="pointer-events-none stroke-zinc-950 [paint-order:stroke]" />;
}
