"use client";

import { useState } from "react";
import raw from "@/content/data/ski/ski-figures.json";
import { Controls, Legend } from "../controls";
import { Line, type Spot } from "../marks";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, surface, text } from "../tokens";

const st = raw.strachanChoke;
const guarded = st.guarded as Spot[];
const guardedStop = st.guardedStop as Spot;
const pure = st.pure as Spot[];
const firstFlag = st.firstFlag as Spot;

export default function SkiStrachanChokeFigure() {
    const [showUnassisted, setShowUnassisted] = useState(true);

    return (
        <Sized>
            {(width) => (
                <>
                    <Controls>
                        <button
                            type="button"
                            aria-pressed={showUnassisted}
                            onClick={() => setShowUnassisted((v) => !v)}
                            className="cursor-pointer py-1.5 text-zinc-500 underline decoration-transparent underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad] aria-pressed:text-white aria-pressed:decoration-[#ffa1ad]"
                        >
                            {showUnassisted ? "hide unassisted run" : "overlay matched unassisted run"}
                        </button>
                    </Controls>
                    <Legend
                        keys={[
                            { name: "4 m backup enabled (stops)", color: palette[1] },
                            ...(showUnassisted ? [{ name: "unassisted network (clips flagged terrain)", color: accent }] : []),
                            { name: "4 m safety margin", color: palette[2], shape: "square" },
                            { name: "trees / flagged", color: "#2d6a47", shape: "square" },
                        ]}
                    />
                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 250 : 340}
                        x={{ domain: st.domainX as [number, number], label: "east (local crop)", unit: "m" }}
                        y={{ domain: st.domainY as [number, number], label: "north", unit: "m" }}
                        label="Overhead view of a failed Mount Strachan approach showing the shaded 4-metre margin, guarded stop, and unassisted first flagged contact"
                    >
                        <StrachanMarks showUnassisted={showUnassisted} />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

function StrachanMarks({ showUnassisted }: { showUnassisted: boolean }) {
    const { x, y } = usePlot();
    const place = ([a, b]: Spot): Spot => [x(a), y(b)];
    const x0 = x(st.domainX[0]);
    const y0 = y(st.domainY[1]);
    const w = x(st.domainX[1]) - x0;
    const h = y(st.domainY[0]) - y0;

    const [sx, sy] = place(guarded[0]);
    const [gx, gy] = place(guardedStop);
    const [fx, fy] = place(firstFlag);

    return (
        <>
            <image href="/projects/ski/strachan-choke.webp" x={x0} y={y0} width={w} height={h} preserveAspectRatio="none" />
            <AxisY />
            <AxisX />

            {/* Unassisted run pushing through and clipping flagged terrain */}
            {showUnassisted && <Line points={pure.map(place)} color={accent} />}

            {/* Guarded run stopping cleanly before the choke */}
            <Line points={guarded.map(place)} color={palette[1]} />

            {/* Launch point */}
            <circle cx={sx} cy={sy} r={4.5} fill="#ffffff" stroke={surface} strokeWidth={1.5} />
            <text x={sx + 8} y={sy - 6} className={text.note}>launch</text>

            {/* Guarded stop */}
            <circle cx={gx} cy={gy} r={5.5} fill={palette[1]} stroke="#ffffff" strokeWidth={1.75} />
            <text x={gx - 10} y={gy + 16} textAnchor="end" className={text.value}>
                {`backup stopped (${st.guardedStopS} s)`}
            </text>

            {/* First flagged contact on unassisted run */}
            {showUnassisted && (
                <>
                    <circle cx={fx} cy={fy} r={6} fill={accent} stroke="#ffffff" strokeWidth={1.75} />
                    <text x={fx + 10} y={fy - 8} className="fill-[#ffa1ad] text-xs font-medium">
                        {`first flagged contact (${st.firstFlagS} s)`}
                    </text>
                </>
            )}
        </>
    );
}
