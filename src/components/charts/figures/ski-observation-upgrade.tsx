"use client";

import { useState } from "react";
import raw from "@/content/data/ski/ski-figures.json";
import { Choice, Controls } from "../controls";
import Plot, { AxisX, Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, quiet, surface, text } from "../tokens";

type RayInfo = {
    angleDeg: number;
    label: string;
    tipX: number;
    tipY: number;
    v1TipX: number;
    v1TipY: number;
    distM: number;
    v1DistM: number;
    dropM: number;
    clearM: number;
    onTrailPct: number;
};

const fork = raw.forkObs;
const rays = fork.rays as RayInfo[];
const VERSIONS = ["original (11 inputs · 0.5 Hz)", "revised (35 inputs · 5 Hz)"] as const;
type Version = (typeof VERSIONS)[number];

export default function SkiObservationUpgradeFigure() {
    const [version, setVersion] = useState<Version>("revised (35 inputs · 5 Hz)");
    const [selected, setSelected] = useState(4); // 30° left — great contrast (open steep off-trail)
    const isV2 = version.startsWith("revised");
    const ray = rays[selected];

    return (
        <Sized>
            {(width) => (
                <>
                    <Controls>
                        <Choice label="policy version" options={VERSIONS} value={version} onChange={setVersion} />
                    </Controls>

                    {/* Ray selector buttons */}
                    <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                        {rays.map((r, i) => (
                            <button
                                key={r.angleDeg}
                                type="button"
                                aria-pressed={selected === i}
                                onClick={() => setSelected(i)}
                                className="cursor-pointer py-1 text-zinc-500 underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:text-[#ffa1ad] aria-pressed:text-white aria-pressed:decoration-[#ffa1ad]"
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>

                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 240 : 300}
                        x={{ domain: fork.domainX as [number, number] }}
                        y={{ domain: fork.domainY as [number, number] }}
                        margin={{ left: 10, right: 10, top: 10, bottom: 10 }}
                        label="Comparison of original and revised seven-ray observations at the same fork"
                    >
                        <ForkMarks isV2={isV2} selected={selected} onSelect={setSelected} />
                    </Plot>

                    {/* Selected ray readings */}
                    <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-zinc-800/80 pt-3 text-xs sm:grid-cols-4">
                        <div>
                            <div className="text-zinc-500">obstacle distance</div>
                            <div className="mt-0.5 font-medium text-white tabular-nums">
                                {`${(isV2 ? ray.distM : ray.v1DistM).toFixed(1)} m`}
                            </div>
                        </div>
                        <div>
                            <div className="text-zinc-500">elevation drop</div>
                            <div className={`mt-0.5 tabular-nums ${isV2 ? "font-medium text-[#ffa1ad]" : "text-zinc-600"}`}>
                                {isV2 ? `${ray.dropM >= 0 ? "+" : ""}${ray.dropM.toFixed(1)} m` : "not observed"}
                            </div>
                        </div>
                        <div>
                            <div className="text-zinc-500">corridor clearance</div>
                            <div className={`mt-0.5 tabular-nums ${isV2 ? "font-medium text-[#ffa1ad]" : "text-zinc-600"}`}>
                                {isV2 ? `${ray.clearM.toFixed(1)} m` : "not observed"}
                            </div>
                        </div>
                        <div>
                            <div className="text-zinc-500">on mapped trail</div>
                            <div className={`mt-0.5 tabular-nums ${isV2 ? "font-medium text-[#ffa1ad]" : "text-zinc-600"}`}>
                                {isV2 ? `${ray.onTrailPct}%` : "not observed"}
                            </div>
                        </div>
                    </div>

                    {/* Distance travelled between decisions at 12 m/s */}
                    <div className="mt-4 border-t border-zinc-800/80 pt-3">
                        <div className="mb-1 text-xs text-zinc-400">Distance travelled between decisions at 12 m/s</div>
                        <Plot
                            change={0}
                            width={width}
                            height={92}
                            x={{ domain: [0, 28], ticks: [0, 6, 12, 18, 24] }}
                            margin={{ left: width < COMPACT ? 86 : 126, right: 54, top: 6, bottom: 26 }}
                            label="Distance travelled at 12 m/s between decisions: 24 m at 0.5 Hz vs 2.4 m at 5 Hz"
                        >
                            <CadenceBars isV2={isV2} />
                        </Plot>
                    </div>
                </>
            )}
        </Sized>
    );
}

function ForkMarks({ isV2, selected, onSelect }: { isV2: boolean; selected: number; onSelect: (i: number) => void }) {
    const { x, y } = usePlot();
    const x0 = x(fork.domainX[0]);
    const y0 = y(fork.domainY[1]);
    const w = x(fork.domainX[1]) - x0;
    const h = y(fork.domainY[0]) - y0;
    const ox = x(0);
    const oy = y(0);

    return (
        <>
            <image href="/projects/ski/fork-map.webp" x={x0} y={y0} width={w} height={h} preserveAspectRatio="none" />
            {rays.map((r, i) => {
                const tx = x(isV2 ? r.tipX : r.v1TipX);
                const ty = y(isV2 ? r.tipY : r.v1TipY);
                const active = i === selected;
                const col = active ? accent : isV2 ? palette[1] : "#d4d4d8";
                return (
                    <g key={r.angleDeg} onClick={() => onSelect(i)} className="cursor-pointer">
                        <line x1={ox} y1={oy} x2={tx} y2={ty} stroke="transparent" strokeWidth={14} />
                        <line
                            x1={ox}
                            y1={oy}
                            x2={tx}
                            y2={ty}
                            stroke={col}
                            strokeWidth={active ? 2.75 : 1.5}
                            opacity={active ? 1 : 0.65}
                        />
                        <circle cx={tx} cy={ty} r={active ? 5 : 3.25} fill={col} stroke={surface} strokeWidth={1.25} />
                    </g>
                );
            })}
            <circle cx={ox} cy={oy} r={5.5} fill="#ffffff" stroke={surface} strokeWidth={2} />
            <text x={ox} y={oy + 18} textAnchor="middle" className={text.note}>skier (heading up)</text>
        </>
    );
}

function CadenceBars({ isV2 }: { isV2: boolean }) {
    const { left, top, bottom, x } = usePlot();
    const h = 16;
    const y1 = top + 4;
    const y2 = bottom - h - 4;

    return (
        <>
            <AxisX grid />
            <text x={left - 10} y={y1 + h / 2} dy="0.32em" textAnchor="end" className={!isV2 ? text.value : text.tick}>0.5 Hz (2.0 s)</text>
            <rect x={x(0)} y={y1} width={x(24) - x(0)} height={h} fill={!isV2 ? accent : quiet} rx={2} />
            <text x={x(24) + 8} y={y1 + h / 2} dy="0.32em" className={!isV2 ? text.value : text.tick}>24.0 m</text>

            <text x={left - 10} y={y2 + h / 2} dy="0.32em" textAnchor="end" className={isV2 ? text.value : text.tick}>5 Hz (0.2 s)</text>
            <rect x={x(0)} y={y2} width={Math.max(4, x(2.4) - x(0))} height={h} fill={isV2 ? accent : quiet} rx={2} />
            <text x={x(2.4) + 8} y={y2 + h / 2} dy="0.32em" className={isV2 ? text.value : text.tick}>2.4 m</text>
        </>
    );
}
