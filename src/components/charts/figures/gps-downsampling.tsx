"use client";

import data from "@/content/data/ski/gps-figures.json";
import { Sized } from "../plot";
import { accent, surface } from "../tokens";

const { d, truth, d_chord } = data.hermite.turn;
// Rotate the segment until the retained fixes are level. Keep metres isotropic.
const span = Math.hypot(...d);
const along = (truth[0] * d[0] + truth[1] * d[1]) / span;
const across = (truth[0] * d[1] - truth[1] * d[0]) / span;

export default function GpsDownsamplingFigure() {
    return (
        <Sized>
            {(width) => {
                const left = 26;
                const right = width - left;
                const scale = (right - left) / span;
                const x = left + along * scale;
                const top = 46;
                const y = top + across * scale;
                const mid = width / 2;
                return (
                    <svg width={width} height={y + 56} role="img"
                        aria-label="On this turn, the recorded position after one second was 3.3 metres from the midpoint of the straight line."
                        textAnchor="middle" fontSize={13} fill="#d4d4d8">
                        <path d={`M${left} ${y} H${right}`} stroke="#a1a1aa" strokeDasharray="5 5" />
                        <path d={`M${left} ${y} L${x} ${top} L${right} ${y}`} fill="none" stroke={accent} strokeWidth={2} />
                        <line x1={x} y1={top} x2={mid} y2={y} stroke="#fafafa" />
                        {[left, right].map((cx, i) => (
                            <g key={i}>
                                <circle cx={cx} cy={y} r={4} fill="#fafafa" />
                                <text x={cx} y={y + 24}>{i * 2} s</text>
                            </g>
                        ))}
                        <circle cx={x} cy={top} r={5} fill={accent} />
                        <text x={x} y={top - 15} fill={accent}>Recorded at 1 s</text>
                        <circle cx={mid} cy={y} r={5} fill={surface} stroke="#d4d4d8" strokeWidth={1.5} />
                        <text x={mid} y={y + 24}>Straight-line estimate</text>
                        <text x={mid + 8} y={(top + y) / 2 + 6} textAnchor="start" fill="#fff"
                            stroke={surface} strokeWidth={4} paintOrder="stroke">{d_chord.toFixed(1)} m</text>
                    </svg>
                );
            }}
        </Sized>
    );
}
