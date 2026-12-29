"use client";

import { useState } from "react";
import gps from "@/content/data/examples/gps.json";
import { Controls, Legend, Playback } from "../../controls";
import { usePlayback } from "../../motion";
import { Line, Points, type Spot } from "../../marks";
import { Callout } from "../../notes";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../../plot";
import { domainOf, type Axis } from "../../scale";
import { COMPACT, accent, palette, quiet, text } from "../../tokens";
import { Spotlight } from "../../types/trajectory";

const truth = gps.truth as Spot[];
const fused = gps.fused as Spot[];
const fixes = gps.gps as [t: number, x: number, y: number][];
const [lostFrom, lostTo] = gps.lost;

const east: Axis = { label: "east", unit: "m" };
const north: Axis = { label: "north", unit: "m" };
const everywhere = [...truth, ...fixes.map(([, x, y]): Spot => [x, y])];
const padded = ([from, to]: [number, number]): [number, number] => [from - 12, to + 12];
const eastDomain = padded(domainOf(east, everywhere.map(([x]) => x), { round: false }));
const northDomain = padded(domainOf(north, everywhere.map(([, y]) => y), { round: false }));
const names = { truth: "true path", gps: "gps", fused: "gps + accelerometer" };

/** Plays the drive back: GPS readings appear once a second, and the estimate carries on when they stop. */
export default function GpsFigure() {
    const playback = usePlayback(14000);
    const [hidden, setHidden] = useState<string[]>([]);
    const toggle = (name: string) => setHidden((now) => (now.includes(name) ? now.filter((other) => other !== name) : [...now, name]));
    const time = playback.at * gps.seconds;

    return (
        <Sized>
            {(width) => (
                <>
                    <Legend
                        keys={[{ name: names.truth, color: quiet }, { name: names.gps, color: palette[1], shape: "dot" }, { name: names.fused, color: accent }]}
                        hidden={hidden}
                        onToggle={toggle}
                    />
                    <Plot equal width={width} height={width < COMPACT ? 290 : 400} x={{ ...east, domain: eastDomain }} y={{ ...north, domain: northDomain }} change={0}>
                        <Drive time={time} hidden={hidden} />
                    </Plot>
                    <div className="mt-2"><Controls><Playback {...playback} format={(at) => `${Math.round(at * gps.seconds)} s`} /></Controls></div>
                </>
            )}
        </Sized>
    );
}

function Drive({ time, hidden }: { time: number; hidden: string[] }) {
    const { x, y, right, top } = usePlot();
    const place = ([a, b]: Spot): Spot => [x(a), y(b)];
    const now = Math.round((time / gps.seconds) * (fused.length - 1));
    const shown = (name: string) => (hidden.includes(name) ? 0 : 1);
    const off = Math.hypot(fused[now][0] - truth[now][0], fused[now][1] - truth[now][1]);
    // The middle of the stretch without GPS, once the drive gets there.
    const gap = Math.round(((lostFrom + lostTo) / 2 / gps.seconds) * (fused.length - 1));

    return (
        <>
            <AxisY />
            <AxisX grid />
            <Line points={truth.map(place)} color={quiet} curve="path" opacity={shown(names.truth)} />
            <Points points={fixes.filter(([t]) => t <= time).map(([, a, b]) => place([a, b]))} color={palette[1]} radius={2.25} opacity={shown(names.gps) * 0.8} />
            <Line points={fused.slice(0, now + 1).map(place)} curve="path" opacity={shown(names.fused)} />
            {shown(names.fused) > 0 && <Spotlight at={place(fused[now])} color={accent} />}
            {now >= gap && shown(names.fused) > 0 && <Callout x={fused[gap][0]} y={fused[gap][1]} label="no gps here" />}
            <text x={right} y={top - 16} textAnchor="end" className={text.value}>{`${off.toFixed(1)} m off`}</text>
        </>
    );
}
