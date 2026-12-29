"use client";

import { useState } from "react";
import { Legend } from "../controls";
import { Crosshair, Inspect, Tooltip, nearest, useCursor } from "../inspect";
import { Area, Line, Points, type Curve, type Spot } from "../marks";
import { clamp } from "../motion";
import { EndLabels, Notes, spread, type Annotation } from "../notes";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { domainOf, formatter, scaleOf, textWidth, type Axis } from "../scale";
import { COMPACT, colorsOf } from "../tokens";

export type Series = {
    name: string;
    /** `null` leaves a gap. */
    points: [x: number, y: number | null][];
    color?: string;
    /** Grey, for what the others are compared against. */
    quiet?: boolean;
    dash?: boolean;
};

export type LineChartProps = {
    data: Series[];
    x?: Axis;
    y?: Axis;
    height?: number;
    curve?: Curve;
    /** Fills down to zero. */
    area?: boolean;
    /** Marks every reading, for a handful of them. */
    points?: boolean;
    notes?: Annotation[];
    /** Lets the reader hide series. */
    toggles?: boolean;
    /** Plots with the same name share their cursor. */
    sync?: string;
    label?: string;
};

/** Values over a continuous axis. Series are named at their ends when there is room, and in a legend otherwise. */
export default function LineChart(props: LineChartProps) {
    return <Sized>{(width) => <Lines {...props} width={width} />}</Sized>;
}

type Look = Series & { stroke: string; hidden: boolean };

function Lines({ data, x = {}, y = {}, height, toggles = false, label, width, area = false, ...rest }: LineChartProps & { width: number }) {
    const [hidden, setHidden] = useState<string[]>([]);
    const tall = height ?? (width < COMPACT ? 240 : 300);
    const colors = colorsOf(data);
    const looks = data.map((series, i): Look => ({ ...series, stroke: colors[i], hidden: hidden.includes(series.name) }));

    const xAxis = { ...x, domain: domainOf(x, data.flatMap(({ points }) => points.map(([at]) => at)), { round: false }) };
    // Hidden series still count, so the axis stays put.
    const yAxis = { zero: area, ...y, domain: domainOf({ zero: area, ...y }, data.flatMap(({ points }) => points.map(([, value]) => value))) };

    // Lines that end too close together to name apart go in a legend.
    const rough = scaleOf(yAxis, yAxis.domain, [tall - 42, 28]);
    const ends = data.map(({ points }) => rough(points.findLast(([, value]) => value !== null)?.[1] ?? yAxis.domain[0]));
    const apart = spread(ends).every((end, i) => Math.abs(end - ends[i]) < 12);
    const direct = data.length > 1 && !toggles && width >= COMPACT && apart;

    const toggle = (name: string) => setHidden((now) => (now.includes(name) ? now.filter((other) => other !== name) : [...now, name]));

    return (
        <>
            {data.length > 1 && !direct && <Legend keys={looks.map(({ name, stroke }) => ({ name, color: stroke }))} hidden={hidden} onToggle={toggles ? toggle : undefined} />}
            <Plot width={width} height={tall} x={xAxis} y={yAxis} margin={direct ? { right: 22 + Math.max(...data.map(({ name }) => textWidth(name))) } : undefined} label={label}>
                <Marks series={looks} xAxis={xAxis} yAxis={yAxis} direct={direct} area={area} {...rest} />
            </Plot>
        </>
    );
}

type MarksProps = Pick<LineChartProps, "curve" | "area" | "points" | "notes" | "sync"> & {
    series: Look[];
    xAxis: Axis & { domain: [number, number] };
    yAxis: Axis & { domain: [number, number] };
    direct: boolean;
};

function Marks({ series, xAxis, yAxis, direct, curve, area, points, notes, sync }: MarksProps) {
    const { x, y } = usePlot();
    const [cursor, setCursor] = useCursor(sync);

    // Context goes underneath whatever it's compared with.
    const layers = [...series].sort((a, b) => Number(b.quiet ?? false) - Number(a.quiet ?? false));
    const spots = (look: Look) => look.points.map(([at, value]): Spot => [x(at), value === null ? NaN : y(value)]);
    const floor = clamp(y(0), y.range()[1], y.range()[0]);

    const positions = [...new Set(series.flatMap((look) => look.points.map(([at]) => at)))].sort((a, b) => a - b);
    const stops = positions.map((at) => ({ x: x(at) }));
    const active = cursor === null ? null : nearest(stops, x(cursor));
    const writeX = formatter(xAxis, xAxis.domain, positions);
    const writeY = formatter(yAxis, yAxis.domain);
    const visible = series.filter((look) => !look.hidden);

    const read = (index: number) => ({
        title: [xAxis.label, writeX(positions[index])].filter(Boolean).join(" "),
        rows: visible.map(({ name, stroke, points: list }) => {
            const value = list.find(([at]) => at === positions[index])?.[1] ?? null;
            return { value: value === null ? "–" : writeY(value), y: value === null ? NaN : y(value), color: stroke, name: series.length > 1 ? name : yAxis.label };
        }),
    });
    const reading = active === null ? null : read(active);

    return (
        <>
            <AxisY />
            <Notes notes={notes} layer="under" />
            <AxisX />
            {area && layers.map((look) => <Area key={look.name} points={spots(look).map(([at, top]) => [at, floor, top])} color={look.stroke} curve={curve} opacity={look.hidden ? 0 : 0.14} />)}
            {layers.map((look) => <Line key={look.name} points={spots(look)} color={look.stroke} curve={curve} dash={look.dash ? "5 4" : undefined} opacity={look.hidden ? 0 : 1} />)}
            {points && layers.map((look) => <Points key={look.name} points={spots(look).filter(([, top]) => Number.isFinite(top))} color={look.stroke} ring opacity={look.hidden ? 0 : 1} />)}
            <Notes notes={notes} layer="over" />
            {direct && <EndLabels ends={series.map((look) => ({ name: look.name, color: look.stroke, y: spots(look).findLast(([, top]) => Number.isFinite(top))?.[1] ?? floor }))} />}
            {reading && <Crosshair x={stops[active!].x} dots={reading.rows} />}
            {reading && <Tooltip x={stops[active!].x} title={reading.title} rows={reading.rows} />}
            <Inspect
                stops={stops}
                active={active}
                onPick={(index) => setCursor(index === null ? null : positions[index])}
                label={`Values of ${series.map(({ name }) => name).join(", ")}`}
                describe={(index) => {
                    const { title, rows } = read(index);
                    return `${title}: ${rows.map(({ name, value }) => `${name ?? ""} ${value}`).join(", ")}`;
                }}
            />
        </>
    );
}
