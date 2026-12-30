"use client";

import { useState } from "react";
import data from "@/content/data/ski/gps-figures.json";
import { Choice, Controls, Legend } from "../controls";
import { Line, Points, type Spot } from "../marks";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { COMPACT, accent, quiet, surface } from "../tokens";

const pts = data.turn1hz.points as Spot[];
const SPACING = ["all points (1 s)", "every other (2 s)"] as const;
type Spacing = (typeof SPACING)[number];

const xs = pts.map(([x]) => x);
const ys = pts.map(([, y]) => y);
const xDomain: [number, number] = [Math.min(...xs) - 10, Math.max(...xs) + 10];
const yDomain: [number, number] = [Math.min(...ys) - 10, Math.max(...ys) + 10];

export default function GpsDownsamplingFigure() {
    const [spacing, setSpacing] = useState<Spacing>("every other (2 s)");
    const [showOmitted, setShowOmitted] = useState(true);
    const downsampled = spacing === "every other (2 s)";

    return (
        <Sized>
            {(width) => (
                <>
                    <Controls>
                        <Choice label="sampling" options={SPACING} value={spacing} onChange={setSpacing} />
                        {downsampled && (
                            <button
                                type="button"
                                aria-pressed={showOmitted}
                                onClick={() => setShowOmitted((v) => !v)}
                                className="cursor-pointer py-1.5 text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad] aria-pressed:text-white aria-pressed:decoration-[#ffa1ad]"
                            >
                                {showOmitted ? "hide omitted points" : "reveal omitted points"}
                            </button>
                        )}
                    </Controls>
                    <Legend
                        keys={[
                            { name: "visible GPS points", color: accent, shape: "dot" },
                            ...(downsampled && showOmitted ? [{ name: "omitted 1 s points", color: quiet, shape: "dot" as const }] : []),
                        ]}
                    />
                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 240 : 290}
                        x={{ domain: xDomain, label: "along track", unit: "m" }}
                        y={{ domain: yDomain, label: "across track", unit: "m" }}
                        label="Real 1 Hz ski turn under simulated 2-second downsampling"
                    >
                        <TurnMarks downsampled={downsampled} showOmitted={showOmitted} />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

function TurnMarks({ downsampled, showOmitted }: { downsampled: boolean; showOmitted: boolean }) {
    const { x, y } = usePlot();
    const place = ([a, b]: Spot): Spot => [x(a), y(b)];
    const visible = downsampled ? pts.filter((_, i) => i % 2 === 0) : pts;
    const omitted = pts.filter((_, i) => i % 2 === 1);

    return (
        <>
            <AxisY />
            <AxisX grid />
            {downsampled && showOmitted && (
                <Line points={pts.map(place)} color={quiet} dash="4 4" opacity={0.45} />
            )}
            <Line points={visible.map(place)} color={accent} />
            <Points points={visible.map(place)} color={accent} radius={4} ring />
            {downsampled && showOmitted && omitted.map((p, i) => {
                const [cx, cy] = place(p);
                return (
                    <circle
                        key={i}
                        cx={cx}
                        cy={cy}
                        r={4.25}
                        fill={surface}
                        stroke={quiet}
                        strokeWidth={1.75}
                    />
                );
            })}
        </>
    );
}
