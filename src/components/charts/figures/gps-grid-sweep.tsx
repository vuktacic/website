"use client";

import { useState } from "react";
import gridRaw from "@/content/data/ski/grid.json";
import { Choice, Controls } from "../controls";
import Plot, { AxisX, Sized, usePlot } from "../plot";
import { accent, quiet, rule, text } from "../tokens";

type GridFit = { name: string; parameters: number; best_epoch: number; loss: number; seconds: number };
const grid = gridRaw as GridFit[];

const FEATURES = ["motion only", "motion + elevation", "motion + elevation + slope"] as const;
type FeatureSet = (typeof FEATURES)[number];
const PREFIX: Record<FeatureSet, "A" | "B" | "C"> = {
    "motion only": "A",
    "motion + elevation": "B",
    "motion + elevation + slope": "C",
};

const DEPTHS = [1, 2, 3] as const;
const WIDTHS = [16, 32, 64, 128] as const;
const FINALISTS = [
    { key: "B2x128", label: "B 2×128 (chosen)", highlight: true },
    { key: "C3x64", label: "C 3×64", highlight: false },
    { key: "A3x64", label: "A 3×64", highlight: false },
] as const;

const LOSS_MIN = 0.605;
const LOSS_MAX = 0.690;

function cellFill(loss: number) {
    const t = Math.max(0, Math.min(1, (LOSS_MAX - loss) / (LOSS_MAX - LOSS_MIN)));
    const r = Math.round(24 + t * (255 - 24));
    const g = Math.round(24 + t * (161 - 24));
    const b = Math.round(27 + t * (173 - 27));
    return `rgb(${r}, ${g}, ${b})`;
}

export default function GpsGridSweepFigure() {
    const [feature, setFeature] = useState<FeatureSet>("motion + elevation");
    const pref = PREFIX[feature];

    const byName = new Map(grid.map((g) => [g.name, g]));
    const finalistRows = FINALISTS.map((f) => {
        const scores = grid.filter((g) => g.name.startsWith(`${f.key}_`)).map((g) => g.loss);
        const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
        return { ...f, scores, mean };
    });

    return (
        <Sized>
            {(width) => {
                const padL = 72;
                const cellGap = 4;
                const cols = WIDTHS.length;
                const cellW = Math.max(52, (width - padL - cellGap * (cols - 1)) / cols);
                const cellH = 38;
                const top = 28;
                const hmH = top + DEPTHS.length * (cellH + cellGap) + 6;

                return (
                    <>
                        <Controls>
                            <Choice label="input features" options={FEATURES} value={feature} onChange={setFeature} />
                        </Controls>

                        {/* Part 1: Single-seed (2026) 3x4 heatmap with fixed colour scale */}
                        <div className="mb-1 flex items-baseline justify-between text-xs text-zinc-400">
                            <span>Initial seed (2026) validation loss — lower is better</span>
                            <span className="tabular-nums text-zinc-500">fixed scale 0.605 – 0.690</span>
                        </div>
                        <svg width={width} height={hmH} role="img" aria-label={`3 by 4 heatmap of initial seed validation loss for ${feature}`} className="block overflow-visible select-none">
                            {WIDTHS.map((w, ci) => (
                                <text key={w} x={padL + ci * (cellW + cellGap) + cellW / 2} y={16} textAnchor="middle" className={text.tick}>
                                    {`${w} units`}
                                </text>
                            ))}
                            {DEPTHS.map((d, ri) => {
                                const y = top + ri * (cellH + cellGap);
                                return (
                                    <g key={d}>
                                        <text x={padL - 10} y={y + cellH / 2} dy="0.32em" textAnchor="end" className={text.tick}>
                                            {`${d} ${d === 1 ? "layer" : "layers"}`}
                                        </text>
                                        {WIDTHS.map((w, ci) => {
                                            const x = padL + ci * (cellW + cellGap);
                                            const fit = byName.get(`${pref}${d}x${w}_2026`);
                                            const loss = fit?.loss ?? LOSS_MAX;
                                            const lightBg = loss < 0.638;
                                            return (
                                                <g key={w}>
                                                    <rect x={x} y={y} width={cellW} height={cellH} rx={2} fill={cellFill(loss)} />
                                                    <text
                                                        x={x + cellW / 2}
                                                        y={y + cellH / 2}
                                                        dy="0.32em"
                                                        textAnchor="middle"
                                                        className={lightBg ? "fill-zinc-950 text-xs font-medium tabular-nums" : "fill-zinc-200 text-xs tabular-nums"}
                                                    >
                                                        {loss.toFixed(3)}
                                                    </text>
                                                </g>
                                            );
                                        })}
                                    </g>
                                );
                            })}
                        </svg>

                        {/* Part 2: Separate five-seed finalist comparison */}
                        <div className="mt-6 mb-1 text-xs text-zinc-400">
                            Five-seed repeats of top three finalists (dots = individual seeds, bar = mean)
                        </div>
                        <Plot
                            change={0}
                            width={width}
                            height={152}
                            x={{ domain: [0.595, 0.632], label: "validation loss across 5 seeds (2026–2030)", ticks: [0.60, 0.61, 0.62, 0.63] }}
                            margin={{ left: 112, right: 56, top: 8, bottom: 42 }}
                            label="Five-seed validation loss spread of top three finalists"
                        >
                            <SeedStrip rows={finalistRows} />
                        </Plot>
                    </>
                );
            }}
        </Sized>
    );
}

type FinalistRow = { key: string; label: string; highlight: boolean; scores: number[]; mean: number };

function SeedStrip({ rows }: { rows: FinalistRow[] }) {
    const { left, right, top, bottom, x } = usePlot();
    const step = (bottom - top) / rows.length;

    return (
        <>
            <AxisX grid />
            {rows.map((row, i) => {
                const cy = top + step * i + step / 2;
                const col = row.highlight ? accent : quiet;
                const lo = Math.min(...row.scores);
                const hi = Math.max(...row.scores);
                return (
                    <g key={row.key}>
                        <text x={left - 12} y={cy} dy="0.32em" textAnchor="end" className={row.highlight ? text.value : text.note}>
                            {row.label}
                        </text>
                        <line x1={x(lo)} y1={cy} x2={x(hi)} y2={cy} className={rule.grid} strokeWidth={2} />
                        {row.scores.map((s, si) => (
                            <circle key={si} cx={x(s)} cy={cy} r={3.75} fill={col} opacity={0.85} />
                        ))}
                        <line x1={x(row.mean)} y1={cy - 10} x2={x(row.mean)} y2={cy + 10} stroke="#ffffff" strokeWidth={2} />
                        <text x={right + 10} y={cy} dy="0.32em" className={row.highlight ? text.value : text.tick}>
                            {row.mean.toFixed(4)}
                        </text>
                    </g>
                );
            })}
        </>
    );
}
