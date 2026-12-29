"use client";

import { useState } from "react";
import { Legend } from "../controls";
import { Inspect, Tooltip } from "../inspect";
import { Points, type Spot } from "../marks";
import { Notes, type Annotation } from "../notes";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { domainOf, formatter, type Axis } from "../scale";
import { COMPACT, colorsOf, surface } from "../tokens";

export type Cloud = { name: string; points: [x: number, y: number][]; color?: string; quiet?: boolean };

export type ScatterChartProps = { data: Cloud[]; x?: Axis; y?: Axis; height?: number; radius?: number; notes?: Annotation[]; label?: string };

/** One dot per reading, for how two measures relate. Three groups at most, or the colours blur together. */
export default function ScatterChart({ data, x = {}, y = {}, height, label, ...rest }: ScatterChartProps) {
    const colors = colorsOf(data);
    const xAxis = { ...x, domain: domainOf(x, data.flatMap(({ points }) => points.map(([at]) => at))) };
    const yAxis = { ...y, domain: domainOf(y, data.flatMap(({ points }) => points.map(([, value]) => value))) };

    return (
        <Sized>
            {(width) => (
                <>
                    {data.length > 1 && <Legend keys={data.map(({ name }, i) => ({ name, color: colors[i], shape: "dot" }))} />}
                    <Plot width={width} height={height ?? (width < COMPACT ? 280 : 360)} x={xAxis} y={yAxis} label={label}>
                        <Marks data={data} colors={colors} xAxis={xAxis} yAxis={yAxis} {...rest} />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

type MarksProps = Pick<ScatterChartProps, "data" | "radius" | "notes"> & { colors: string[]; xAxis: Axis & { domain: [number, number] }; yAxis: Axis & { domain: [number, number] } };

function Marks({ data, colors, xAxis, yAxis, radius = 2.75, notes }: MarksProps) {
    const { x, y } = usePlot();
    const [active, setActive] = useState<number | null>(null);
    const writeX = formatter(xAxis, xAxis.domain);
    const writeY = formatter(yAxis, yAxis.domain);

    // Left to right, so the arrow keys walk across the plot.
    const all = data.flatMap(({ name, points }, i) => points.map(([a, b]) => ({ name, color: colors[i], a, b, x: x(a), y: y(b) }))).sort((p, q) => p.a - q.a);
    const read = (index: number) => [{ name: xAxis.label ?? "x", value: writeX(all[index].a) }, { name: yAxis.label ?? "y", value: writeY(all[index].b) }];
    const spot = active === null ? undefined : all[active];

    return (
        <>
            <AxisY />
            <Notes notes={notes} layer="under" />
            <AxisX grid />
            {data.map(({ name, points }, i) => <Points key={name} points={points.map(([a, b]): Spot => [x(a), y(b)])} color={colors[i]} radius={radius} opacity={0.85} />)}
            <Notes notes={notes} layer="over" />
            {spot && <circle cx={spot.x} cy={spot.y} r={radius + 2.5} fill={spot.color} stroke={surface} strokeWidth={4} className="[paint-order:stroke]" />}
            {spot && <Tooltip x={spot.x} y={spot.y} title={data.length > 1 ? spot.name : undefined} rows={read(active!)} />}
            <Inspect stops={all} active={active} onPick={setActive} label="Points, left to right" describe={(i) => `${data.length > 1 ? `${all[i].name}, ` : ""}${read(i).map(({ name, value }) => `${name} ${value}`).join(", ")}`} />
        </>
    );
}
