"use client";

import { useEffect, useRef, useState } from "react";
import filmRaw from "@/content/data/ski/film.json";
import rlRaw from "@/content/data/ski/rl_descent.json";
import { Controls, Legend, Slider } from "../controls";
import { Line, type Spot } from "../marks";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, surface, text } from "../tokens";

type FilmData = { track: Spot[]; overrides: number[] };
type RlData = { track: Spot[]; arrival_s: number; override_ticks: number[] };

const film = filmRaw as unknown as FilmData;
const rl = rlRaw as unknown as RlData;

const MAX_TICK = rl.track.length - 1; // 543 -> 108.6 s (544 control updates)
const ORIG_MAX_TICK = film.track.length - 1; // 437 -> 87.4 s (438 control updates)
const BASE_TICK = Math.round(rl.arrival_s * 5); // 453 -> 90.6 s

const allPts = [...film.track, ...rl.track];
const xs = allPts.map(([x]) => x);
const ys = allPts.map(([, y]) => y);
const xDomain: [number, number] = [Math.min(...xs) - 45, Math.max(...xs) + 45];
const yDomain: [number, number] = [Math.min(...ys) - 45, Math.max(...ys) + 45];

export default function SkiDescentCompareFigure() {
    const [tick, setTick] = useState(BASE_TICK);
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
        }, 55);
        return () => {
            if (timer.current !== null) window.clearInterval(timer.current);
        };
    }, [playing]);

    const origTick = Math.min(tick, ORIG_MAX_TICK);
    const origOvrSoFar = film.overrides.filter((t) => t <= origTick).length;
    const rlOvrSoFar = rl.override_ticks.filter((t) => t <= tick).length;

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
                            onClick={() => {
                                setPlaying(false);
                                setTick(BASE_TICK);
                            }}
                            className="cursor-pointer py-1.5 text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad]"
                        >
                            base crossing (90.6 s)
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setPlaying(false);
                                setTick(rl.override_ticks[0] ?? 506);
                            }}
                            className="cursor-pointer py-1.5 text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad]"
                        >
                            post-base overrides (101.2 s)
                        </button>
                    </Controls>

                    <div className="mb-3">
                        <Slider
                            label="elapsed"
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
                            { name: "original hybrid (77 of 438 control updates overridden)", color: palette[1] },
                            { name: "final RL + 4 m guard (2 of 544 control updates overridden)", color: accent },
                            { name: "override control updates", color: palette[2], shape: "dot" },
                        ]}
                    />

                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 280 : 350}
                        x={{ domain: xDomain, label: "east from launch", unit: "m" }}
                        y={{ domain: yDomain, label: "north from launch", unit: "m" }}
                        label="Synced comparison of original hybrid descent and final RL descent from the same Black Mountain launch"
                    >
                        <CompareMarks tick={tick} origTick={origTick} />
                    </Plot>

                    <div className="mt-2 flex flex-wrap justify-between gap-x-6 gap-y-1 text-xs tabular-nums text-zinc-400">
                        <span>
                            {`Original (${tick > ORIG_MAX_TICK ? "finished at 87.6 s" : `${(origTick * 0.2).toFixed(1)} s`}): ${origOvrSoFar} of 438 control updates overridden`}
                        </span>
                        <span className="text-zinc-200">
                            {`Final (${(tick * 0.2).toFixed(1)} s): ${rlOvrSoFar} of 544 control updates overridden`}
                        </span>
                    </div>
                </>
            )}
        </Sized>
    );
}

function CompareMarks({ tick, origTick }: { tick: number; origTick: number }) {
    const { x, y } = usePlot();
    const place = ([a, b]: Spot): Spot => [x(a), y(b)];

    const [ox, oy] = place(film.track[origTick]);
    const [rx, ry] = place(rl.track[tick]);
    const [bx, by] = place(rl.track[BASE_TICK]);
    const [o1x, o1y] = place(rl.track[rl.override_ticks[0]]);

    return (
        <>
            <AxisY />
            <AxisX grid />

            {/* Full paths faded */}
            <Line points={film.track.map(place)} color={palette[1]} opacity={0.22} dash="4 3" />
            <Line points={rl.track.map(place)} color={accent} opacity={0.22} />

            {/* Synced paths up to elapsed time (original freezes at 87.6 s) */}
            <Line points={film.track.slice(0, origTick + 1).map(place)} color={palette[1]} dash="4 3" />
            <Line points={rl.track.slice(0, tick + 1).map(place)} color={accent} />

            {/* Original override ticks */}
            {film.overrides.filter((t) => t <= origTick).map((t) => {
                const [px, py] = place(film.track[t]);
                return <circle key={`o-${t}`} cx={px} cy={py} r={2.2} fill={palette[1]} opacity={0.85} />;
            })}

            {/* Final base crossing marker at 90.6 s */}
            {tick >= BASE_TICK && (
                <>
                    <circle cx={bx} cy={by} r={5} fill="#ffffff" stroke={surface} strokeWidth={1.75} />
                    <text x={bx - 10} y={by - 4} textAnchor="end" className={text.value}>base reached (90.6 s)</text>
                </>
            )}

            {/* Two final post-base overrides at 101.2 s and 101.4 s */}
            {rl.override_ticks.filter((t) => t <= tick).map((t) => {
                const [px, py] = place(rl.track[t]);
                return <circle key={`r-${t}`} cx={px} cy={py} r={5} fill={palette[2]} stroke="#ffffff" strokeWidth={1.5} />;
            })}
            {tick >= rl.override_ticks[0] && (
                <text x={o1x - 10} y={o1y - 12} textAnchor="end" className="fill-[#c08a2b] text-xs font-medium">
                    2 overrides (101.2, 101.4 s)
                </text>
            )}

            {/* Active position dots */}
            <circle cx={ox} cy={oy} r={4.5} fill={palette[1]} stroke={surface} strokeWidth={1.5} />
            <circle cx={rx} cy={ry} r={5.5} fill={accent} stroke={surface} strokeWidth={1.75} />
        </>
    );
}
