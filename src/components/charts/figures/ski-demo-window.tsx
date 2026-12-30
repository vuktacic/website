"use client";

import { useState } from "react";
import raw from "@/content/data/ski/ski-figures.json";
import { Controls, Legend } from "../controls";
import { Line, type Spot } from "../marks";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, quiet, surface, text } from "../tokens";

type WinPt = { t: number; x: number; y: number; speed: number };
const demo = raw.demoWindow;
const pts = demo.points as WinPt[];

export default function SkiDemoWindowFigure() {
    const [revealed, setRevealed] = useState(false);

    return (
        <Sized>
            {(width) => (
                <>
                    <Controls>
                        <button
                            type="button"
                            aria-pressed={revealed}
                            onClick={() => setRevealed((v) => !v)}
                            className="cursor-pointer py-1.5 text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad] aria-pressed:text-white aria-pressed:decoration-[#ffa1ad]"
                        >
                            {revealed ? "hide training targets" : "reveal training targets (+1 s, +2 s)"}
                        </button>
                    </Controls>
                    <Legend
                        keys={[
                            { name: "history (−1 s, 0 s)", color: palette[1], shape: "dot" },
                            { name: "current skier (0 s)", color: "#ffffff", shape: "dot" },
                            ...(revealed ? [{ name: "training targets (+1 s, +2 s)", color: accent, shape: "dot" as const }] : []),
                        ]}
                    />
                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 220 : 250}
                        x={{ domain: [-16, 30], label: "forward (local skier frame)", unit: "m" }}
                        y={{ domain: [-5, 13], label: "left", unit: "m" }}
                        label="Four-point training example at -1, 0, +1, and +2 seconds in local metres"
                    >
                        <WindowMarks revealed={revealed} />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

function WindowMarks({ revealed }: { revealed: boolean }) {
    const { x, y, right, top } = usePlot();
    const place = (p: WinPt): Spot => [x(p.x), y(p.y)];
    const pHist = pts.slice(0, 2);
    const pFut = pts.slice(1);
    const cur = place(pts[1]);
    const prev = place(pts[0]);

    return (
        <>
            <AxisY />
            <AxisX grid />

            {/* Straight-ahead reference heading at t = 0 */}
            <Line points={[cur, [x(26), y(0)]]} color={quiet} dash="3 4" opacity={0.45} />

            {/* History segment (-1 -> 0) */}
            <Line points={pHist.map(place)} color={palette[1]} />

            {/* Future target segment (0 -> +1 -> +2) */}
            {revealed && <Line points={pFut.map(place)} color={accent} />}

            {/* History point at -1 s */}
            <circle cx={prev[0]} cy={prev[1]} r={5} fill={palette[1]} stroke={surface} strokeWidth={1.5} />
            <text x={prev[0]} y={prev[1] - 12} textAnchor="middle" className={text.note}>−1 s (history)</text>

            {/* Current skier at 0 s */}
            <circle cx={cur[0]} cy={cur[1]} r={8} fill="none" stroke={accent} strokeWidth={1.5} opacity={0.7} />
            <circle cx={cur[0]} cy={cur[1]} r={5} fill="#ffffff" stroke={surface} strokeWidth={1.5} />
            <text x={cur[0]} y={cur[1] + 20} textAnchor="middle" className={text.value}>0 s (current)</text>

            {/* Target points (+1 s, +2 s) */}
            {pts.slice(2).map((p) => {
                const [cx, cy] = place(p);
                return (
                    <g key={p.t}>
                        <circle
                            cx={cx}
                            cy={cy}
                            r={revealed ? 5.5 : 4.5}
                            fill={revealed ? accent : surface}
                            stroke={revealed ? surface : quiet}
                            strokeWidth={revealed ? 1.5 : 1.5}
                            strokeDasharray={revealed ? undefined : "2 2"}
                        />
                        <text x={cx} y={cy - 12} textAnchor="middle" className={revealed ? "fill-[#ffa1ad] text-xs font-medium tabular-nums" : text.tick}>
                            {revealed ? `+${p.t} s (target)` : `+${p.t} s`}
                        </text>
                    </g>
                );
            })}

            {/* Compact readout */}
            <text x={right} y={top + 4} textAnchor="end" className={text.tick}>
                {`history: ${pts[1].speed.toFixed(1)} m/s · ${demo.historyHeadingDeg >= 0 ? "+" : ""}${demo.historyHeadingDeg.toFixed(1)}°/s`}
            </text>
            {revealed && (
                <text x={right} y={top + 20} textAnchor="end" className="fill-[#ffa1ad] text-xs font-medium tabular-nums">
                    {`targets (+2 s): +${demo.targetHeadingDeg.toFixed(1)}° heading · ${demo.targetSpeedMps.toFixed(1)} m/s`}
                </text>
            )}
        </>
    );
}
