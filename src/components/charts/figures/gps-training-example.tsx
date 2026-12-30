"use client";

import { useState } from "react";
import data from "@/content/data/ski/gps-figures.json";
import { Choice, Controls } from "../controls";
import { Sized } from "../plot";
import { accent, palette, quiet, surface, text } from "../tokens";

const PATTERNS = ["2–2–2 pattern (1 target)", "2–3–2 pattern (2 targets)"] as const;
type Pattern = (typeof PATTERNS)[number];

type Step = { t: number; x: number; y: number; speed: number; heading_rel: number };
const timeline = data.timeline as Step[];

const CONFIG: Record<Pattern, { kept: number[]; targets: number[]; intervals: [number, number, string][] }> = {
    "2–2–2 pattern (1 target)": {
        kept: [0, 2, 4, 6],
        targets: [3],
        intervals: [[0, 2, "2 s"], [2, 4, "2 s gap"], [4, 6, "2 s"]],
    },
    "2–3–2 pattern (2 targets)": {
        kept: [0, 2, 5, 7],
        targets: [3, 4],
        intervals: [[0, 2, "2 s"], [2, 5, "3 s gap"], [5, 7, "2 s"]],
    },
};

export default function GpsTrainingExampleFigure() {
    const [pattern, setPattern] = useState<Pattern>("2–2–2 pattern (1 target)");
    const [showAnswer, setShowAnswer] = useState(false);
    const cfg = CONFIG[pattern];
    const maxT = 7;

    return (
        <Sized>
            {(width) => {
                const pad = 28;
                const span = Math.max(220, width - pad * 2);
                const xOf = (t: number) => pad + (t / maxT) * span;
                const cy = 62;
                const height = showAnswer ? 148 : 112;

                return (
                    <>
                        <Controls>
                            <Choice label="gap pattern" options={PATTERNS} value={pattern} onChange={setPattern} />
                            <button
                                type="button"
                                aria-pressed={showAnswer}
                                onClick={() => setShowAnswer((v) => !v)}
                                className="cursor-pointer py-1.5 text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad] aria-pressed:text-white aria-pressed:decoration-[#ffa1ad]"
                            >
                                {showAnswer ? "hide answer" : "show answer"}
                            </button>
                        </Controls>

                        <svg width={width} height={height} role="img" aria-label={`One-second GPS timeline for ${pattern}`} className="block overflow-visible select-none">
                            {/* Baseline rail */}
                            <line x1={xOf(0)} y1={cy} x2={xOf(maxT)} y2={cy} stroke="#27272a" strokeWidth={2} />

                            {/* Interval brackets above the strip */}
                            {cfg.intervals.map(([a, b, label]) => {
                                const xa = xOf(a);
                                const xb = xOf(b);
                                const isGap = label.includes("gap");
                                const by = 32;
                                return (
                                    <g key={`${a}-${b}`}>
                                        <path
                                            d={`M ${xa} ${by + 6} V ${by} H ${xb} V ${by + 6}`}
                                            fill="none"
                                            stroke={isGap ? accent : quiet}
                                            strokeWidth={1.25}
                                            opacity={isGap ? 0.9 : 0.65}
                                        />
                                        <text
                                            x={(xa + xb) / 2}
                                            y={by - 8}
                                            textAnchor="middle"
                                            className={isGap ? "fill-[#ffa1ad] text-xs font-medium tabular-nums" : text.tick}
                                        >
                                            {label}
                                        </text>
                                    </g>
                                );
                            })}

                            {/* Second-by-second dots */}
                            {timeline.map((step) => {
                                const cx = xOf(step.t);
                                const isKept = cfg.kept.includes(step.t);
                                const isTarget = cfg.targets.includes(step.t);
                                const tag = isKept ? "input" : isTarget ? "target" : "hidden";

                                return (
                                    <g key={step.t}>
                                        <circle
                                            cx={cx}
                                            cy={cy}
                                            r={isKept || isTarget ? 6.5 : 4}
                                            fill={isTarget ? accent : isKept ? palette[1] : surface}
                                            stroke={isTarget ? accent : isKept ? palette[1] : "#3f3f46"}
                                            strokeWidth={2}
                                        />
                                        <text x={cx} y={cy + 22} textAnchor="middle" className={isTarget ? "fill-[#ffa1ad] text-xs font-medium tabular-nums" : isKept ? text.note : "fill-zinc-600 text-xs tabular-nums"}>
                                            {`${step.t} s`}
                                        </text>
                                        <text x={cx} y={cy + 37} textAnchor="middle" className={isTarget ? "fill-[#ffa1ad] text-[11px]" : isKept ? "fill-zinc-400 text-[11px]" : "fill-zinc-600 text-[11px]"}>
                                            {tag}
                                        </text>
                                    </g>
                                );
                            })}

                            {/* Revealed recorded target readout */}
                            {showAnswer && (
                                <text x={pad} y={height - 10} className={text.value}>
                                    {cfg.targets
                                        .map((t) => {
                                            const s = timeline[t];
                                            return `t = ${t} s: (${s.x.toFixed(1)}, ${s.y.toFixed(1)}) m, ${s.speed.toFixed(1)} m/s, ${s.heading_rel >= 0 ? "+" : ""}${s.heading_rel.toFixed(1)}°`;
                                        })
                                        .join("   ·   ")}
                                </text>
                            )}
                        </svg>
                    </>
                );
            }}
        </Sized>
    );
}
