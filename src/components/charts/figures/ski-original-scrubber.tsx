"use client";

import { useEffect, useRef, useState } from "react";
import filmRaw from "@/content/data/ski/film.json";
import { Controls, Legend, Slider } from "../controls";
import { Line, type Spot } from "../marks";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, quiet, surface, text } from "../tokens";

type FilmData = {
    track: Spot[];
    speed: number[];
    rays: Spot[][];
    projection: Spot[][];
    overrides: number[];
};

const film = filmRaw as unknown as FilmData;
const MAX_TICK = film.track.length - 1; // 437 -> 87.4 s (438 ticks = 87.6 s)
const overrideSet = new Set(film.overrides);

const xs = film.track.map(([x]) => x);
const ys = film.track.map(([, y]) => y);
const xDomain: [number, number] = [Math.min(...xs) - 45, Math.max(...xs) + 45];
const yDomain: [number, number] = [Math.min(...ys) - 45, Math.max(...ys) + 45];

export default function SkiOriginalScrubberFigure() {
    const [tick, setTick] = useState(film.overrides[8] ?? 40);
    const [playing, setPlaying] = useState(false);
    const timer = useRef<number | null>(null);

    useEffect(() => {
        if (!playing) {
            if (timer.current !== null) window.clearInterval(timer.current);
            timer.current = null;
            return;
        }
        timer.current = window.setInterval(() => {
            setTick((prev) => {
                if (prev >= MAX_TICK) {
                    setPlaying(false);
                    return MAX_TICK;
                }
                return prev + 2;
            });
        }, 60);
        return () => {
            if (timer.current !== null) window.clearInterval(timer.current);
        };
    }, [playing]);

    const jumpNextOverride = () => {
        setPlaying(false);
        const next = film.overrides.find((t) => t > tick) ?? film.overrides[0];
        setTick(next);
    };

    const cumOverrides = film.overrides.filter((t) => t <= tick).length;
    const isOverride = overrideSet.has(tick);
    const elapsed = (tick * 0.2).toFixed(1);

    return (
        <Sized>
            {(width) => (
                <>
                    <Controls>
                        <button
                            type="button"
                            onClick={() => {
                                if (tick >= MAX_TICK) setTick(0);
                                setPlaying((p) => !p);
                            }}
                            className="cursor-pointer py-1.5 text-white transition-colors duration-300 hover:text-[#ffa1ad]"
                        >
                            {playing ? "pause" : "play"}
                        </button>
                        <button
                            type="button"
                            onClick={jumpNextOverride}
                            className="cursor-pointer py-1.5 text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad]"
                        >
                            next override tick
                        </button>
                        <span className="ml-auto text-xs tabular-nums text-zinc-400">
                            {`t = ${elapsed} s / 87.6 s · `}
                            <span className={isOverride ? "font-medium text-[#c08a2b]" : "text-zinc-200"}>
                                {`${cumOverrides} / ${film.overrides.length} backup overrides`}
                            </span>
                        </span>
                    </Controls>

                    <div className="mb-3">
                        <Slider
                            label="time"
                            min={0}
                            max={MAX_TICK}
                            value={tick}
                            onChange={(v) => {
                                setPlaying(false);
                                setTick(v);
                            }}
                            format={(v) => `${(v * 0.2).toFixed(1)} s`}
                        />
                    </div>

                    <Legend
                        keys={[
                            { name: "actual track", color: accent },
                            { name: "2.1 s projection (not a replay)", color: "#ffffff" },
                            { name: "7 terrain rays", color: palette[1] },
                            { name: "backup override ticks", color: palette[2], shape: "dot" },
                        ]}
                    />

                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 280 : 350}
                        x={{ domain: xDomain, label: "east from launch", unit: "m" }}
                        y={{ domain: yDomain, label: "north from launch", unit: "m" }}
                        label="Original Black Mountain run scrubbed at 5 Hz with seven rays, 2.1-second projection, and override ticks"
                    >
                        <ScrubMarks tick={tick} isOverride={isOverride} />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

function ScrubMarks({ tick, isOverride }: { tick: number; isOverride: boolean }) {
    const { x, y, right, top } = usePlot();
    const place = ([a, b]: Spot): Spot => [x(a), y(b)];

    const pos = film.track[tick];
    const [cx, cy] = place(pos);
    const rayIdx = Math.min(film.rays.length - 1, Math.floor(tick / 10));
    const rayOrigin = place(film.track[Math.min(MAX_TICK, rayIdx * 10)]);
    const rays = film.rays[rayIdx] ?? [];
    const proj = film.projection[tick] ?? [];

    return (
        <>
            <AxisY />
            <AxisX grid />

            {/* Full path context */}
            <Line points={film.track.map(place)} color={quiet} opacity={0.35} />
            {/* Travelled path up to current tick */}
            <Line points={film.track.slice(0, tick + 1).map(place)} color={accent} />

            {/* Past override ticks highlighted along path */}
            {film.overrides.filter((t) => t <= tick).map((t) => {
                const [ox, oy] = place(film.track[t]);
                return <circle key={t} cx={ox} cy={oy} r={2.6} fill={palette[2]} opacity={0.9} />;
            })}

            {/* Seven terrain rays from the latest 0.5 Hz observation */}
            {rays.map((tip, i) => {
                const [tx, ty] = place(tip);
                return (
                    <line
                        key={i}
                        x1={rayOrigin[0]}
                        y1={rayOrigin[1]}
                        x2={tx}
                        y2={ty}
                        stroke={palette[1]}
                        strokeWidth={1.1}
                        opacity={0.55}
                    />
                );
            })}

            {/* 2.1 s projected path ahead (projection, not a replay) */}
            {proj.length > 1 && (
                <Line
                    points={[pos, ...proj].map(place)}
                    color={isOverride ? palette[2] : "#ffffff"}
                    dash="4 3"
                />
            )}

            {/* Current skier */}
            <circle cx={cx} cy={cy} r={5.5} fill={isOverride ? palette[2] : accent} stroke={surface} strokeWidth={1.75} />

            <text x={right} y={top + 4} textAnchor="end" className={isOverride ? "fill-[#c08a2b] text-xs font-medium" : text.tick}>
                {isOverride
                    ? `backup override active · ${(film.speed[tick] * 3.6).toFixed(0)} km/h`
                    : `network + screening · ${(film.speed[tick] * 3.6).toFixed(0)} km/h`}
            </text>
        </>
    );
}
