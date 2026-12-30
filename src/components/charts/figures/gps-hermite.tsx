"use client";

import { useState } from "react";
import data from "@/content/data/ski/gps-figures.json";
import { Choice, Controls, Legend } from "../controls";
import { Line, type Spot } from "../marks";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, quiet, surface, text } from "../tokens";

const EXAMPLES = ["turn (53°)", "straight (1°)"] as const;
type ExampleKind = (typeof EXAMPLES)[number];

type HermiteCase = {
    T: number;
    u: number;
    d: [number, number];
    v: [number, number];
    chord: [number, number];
    hermite: [number, number];
    truth: [number, number];
    d_chord: number;
    d_hermite: number;
};

const CASES: Record<ExampleKind, HermiteCase> = {
    "turn (53°)": data.hermite.turn as unknown as HermiteCase,
    "straight (1°)": data.hermite.straight as unknown as HermiteCase,
};

function hermiteCurve(c: HermiteCase, steps = 32): Spot[] {
    const out: Spot[] = [];
    for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const h10 = s ** 3 - 2 * s ** 2 + s;
        const h01 = -2 * s ** 3 + 3 * s ** 2;
        const h11 = s ** 3 - s ** 2;
        const x = h01 * c.d[0] + h10 * c.T * c.u + h11 * c.T * c.v[0];
        const y = h01 * c.d[1] + h11 * c.T * c.v[1];
        out.push([x, y]);
    }
    return out;
}

export default function GpsHermiteFigure() {
    const [kind, setKind] = useState<ExampleKind>("turn (53°)");
    const [revealed, setRevealed] = useState(false);
    const c = CASES[kind];

    return (
        <Sized>
            {(width) => (
                <>
                    <Controls>
                        <Choice label="segment" options={EXAMPLES} value={kind} onChange={setKind} />
                        <button
                            type="button"
                            aria-pressed={revealed}
                            onClick={() => setRevealed((v) => !v)}
                            className="cursor-pointer py-1.5 text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad] aria-pressed:text-white aria-pressed:decoration-[#ffa1ad]"
                        >
                            {revealed ? "hide phone measurement" : "reveal phone measurement"}
                        </button>
                    </Controls>
                    <Legend
                        keys={[
                            { name: "straight chord", color: quiet },
                            { name: "cubic Hermite curve", color: accent },
                            ...(revealed ? [{ name: "hidden phone measurement", color: "#ffffff", shape: "dot" as const }] : []),
                        ]}
                    />
                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 240 : 280}
                        x={{ domain: [-2, 36], label: "forward", unit: "m" }}
                        y={{ domain: [-3, 17], label: "left", unit: "m" }}
                        label={`Cubic Hermite vs straight chord on ${kind}`}
                    >
                        <HermiteMarks c={c} revealed={revealed} />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

function HermiteMarks({ c, revealed }: { c: HermiteCase; revealed: boolean }) {
    const { x, y, right, top } = usePlot();
    const place = ([a, b]: Spot): Spot => [x(a), y(b)];
    const curve = hermiteCurve(c);
    const arrowScale = 0.32;

    const p0 = place([0, 0]);
    const p1 = place(c.d);
    const v0End = place([c.u * arrowScale, 0]);
    const v1End = place([c.d[0] + c.v[0] * arrowScale, c.d[1] + c.v[1] * arrowScale]);
    const chord = place(c.chord);
    const herm = place(c.hermite);
    const truth = place(c.truth);

    return (
        <>
            <AxisY />
            <AxisX grid />
            {/* Straight chord */}
            <Line points={[p0, p1]} color={quiet} dash="4 4" />
            {/* Hermite curve */}
            <Line points={curve.map(place)} color={accent} />

            {/* Endpoint velocity arrows */}
            <VelArrow from={p0} to={v0End} color={palette[1]} />
            <VelArrow from={p1} to={v1End} color={palette[1]} />

            {/* Correction vector between chord midpoint and Hermite midpoint */}
            {Math.hypot(herm[0] - chord[0], herm[1] - chord[1]) > 4 && (
                <VelArrow from={chord} to={herm} color={accent} />
            )}

            {/* Endpoints */}
            <circle cx={p0[0]} cy={p0[1]} r={4.5} fill="#d4d4d8" />
            <circle cx={p1[0]} cy={p1[1]} r={4.5} fill="#d4d4d8" />
            <text x={p0[0] + 6} y={p0[1] + 15} className={text.tick}>p₀</text>
            <text x={p1[0] + 8} y={p1[1] - 8} className={text.tick}>p₁</text>

            {/* Midpoints */}
            <circle cx={chord[0]} cy={chord[1]} r={4} fill={quiet} stroke={surface} strokeWidth={1.5} />
            <circle cx={herm[0]} cy={herm[1]} r={4.5} fill={accent} stroke={surface} strokeWidth={1.5} />

            {/* Revealed hidden phone measurement */}
            {revealed && (
                <>
                    <circle cx={truth[0]} cy={truth[1]} r={6} fill="none" stroke="#ffffff" strokeWidth={2} />
                    <text x={right} y={top + 4} textAnchor="end" className={text.value}>
                        {`error · chord ${c.d_chord.toFixed(2)} m · Hermite ${c.d_hermite.toFixed(2)} m`}
                    </text>
                </>
            )}
        </>
    );
}

function VelArrow({ from, to, color }: { from: Spot; to: Spot; color: string }) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.hypot(dx, dy);
    if (len < 3) return null;
    const ux = dx / len;
    const uy = dy / len;
    const head = Math.min(8, len * 0.4);
    const bx = to[0] - ux * head;
    const by = to[1] - uy * head;
    const px = -uy * (head * 0.42);
    const py = ux * (head * 0.42);
    return (
        <g>
            <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={color} strokeWidth={1.75} strokeLinecap="round" />
            <polygon points={`${to[0]},${to[1]} ${bx + px},${by + py} ${bx - px},${by - py}`} fill={color} />
        </g>
    );
}
