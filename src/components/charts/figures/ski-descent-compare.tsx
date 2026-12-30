"use client";

import { useEffect, useRef, useState } from "react";
import filmRaw from "@/content/data/ski/film.json";
import rlRaw from "@/content/data/ski/rl_descent.json";
import { Controls, Legend, Slider } from "../controls";
import { Line, type Spot } from "../marks";
import Plot, { Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, surface } from "../tokens";

type FilmData = { track: Spot[]; overrides: number[] };
type RlData = { track: Spot[]; arrival_s: number; override_ticks: number[] };

const film = filmRaw as unknown as FilmData;
const rl = rlRaw as unknown as RlData;

const ORIG_MAX_TICK = film.track.length - 1; // 437 -> 87.4 s (438 control updates)
const BASE_TICK = Math.round(rl.arrival_s * 5); // 453 -> 90.6 s

const allPts = [...film.track, ...rl.track.slice(0, BASE_TICK + 1)];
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
                if (prev >= BASE_TICK) {
                    setPlaying(false);
                    return BASE_TICK;
                }
                return Math.min(BASE_TICK, prev + 2);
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
                                if (tick >= BASE_TICK) setTick(0);
                                setPlaying((p) => !p);
                            }}
                            className="cursor-pointer py-1.5 text-white transition-colors duration-300 hover:text-[#ffa1ad]"
                        >
                            {playing ? "pause" : "play"}
                        </button>
                    </Controls>

                    <div className="mb-3">
                        <Slider
                            label="elapsed"
                            min={0}
                            max={BASE_TICK}
                            value={tick}
                            onChange={(v) => {
                                setPlaying(false);
                                setTick(v);
                            }}
                            format={(v) => `${(v * 0.2).toFixed(1)} s`}
                        />
                    </div>

                    <Legend keys={[
                        { name: `Original · ${origOvrSoFar} overrides`, color: palette[1] },
                        { name: `Final · ${rlOvrSoFar} overrides`, color: accent },
                    ]} />

                    <Plot
                        equal
                        margin={{ top: 12, bottom: 12, left: 12, right: 12 }}
                        change={0}
                        width={width}
                        height={width < COMPACT ? 280 : 350}
                        x={{ domain: xDomain }}
                        y={{ domain: yDomain }}
                        label="Synced comparison of original hybrid descent and final RL descent from the same Black Mountain launch"
                    >
                        <CompareMarks tick={tick} origTick={origTick} />
                    </Plot>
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

    return (
        <>
            {/* Full paths faded */}
            <Line points={film.track.map(place)} color={palette[1]} opacity={0.22} dash="4 3" />
            <Line points={rl.track.slice(0, BASE_TICK + 1).map(place)} color={accent} opacity={0.22} />

            {/* Synced paths up to elapsed time (original freezes at 87.6 s) */}
            <Line points={film.track.slice(0, origTick + 1).map(place)} color={palette[1]} dash="4 3" />
            <Line points={rl.track.slice(0, tick + 1).map(place)} color={accent} />

            {/* Active position dots */}
            <circle cx={ox} cy={oy} r={4.5} fill={palette[1]} stroke={surface} strokeWidth={1.5} />
            <circle cx={rx} cy={ry} r={5.5} fill={accent} stroke={surface} strokeWidth={1.75} />
        </>
    );
}
