"use client";

import { useState } from "react";
import { Slider } from "../controls";
import { accent, surface } from "../tokens";

// Same grip budget as skier/rl.py, travelling along the fall line.
const limit = 70 * 9.81 * Math.cos(Math.PI / 9);
const request = 70 * 15 ** 2 / 30;
const radius = 114;
const targetX = radius * request / limit;

export default function SkiGrip() {
    const [percent, setPercent] = useState(40);
    const brake = limit * percent / 100;
    const available = Math.sqrt(Math.max(0, limit ** 2 - brake ** 2));
    const over = request > available;
    const x = Math.min(targetX, radius * available / limit);
    const y = radius * percent / 100;

    return (
        <div className="mx-auto max-w-[440px] tabular-nums">
            <svg viewBox="0 0 340 292" className="block w-full" role="img"
                aria-label={`Grip circle. Braking uses ${Math.round(brake)} N. The skier can apply ${Math.round(Math.min(request, available))} N of the 525 N requested for the turn.`}>
                <g transform="translate(148 136)" fontSize={12} fill="#d4d4d8">
                    <circle r={radius} fill={accent} fillOpacity={0.045} stroke="#a1a1aa" strokeWidth={1.3} />
                    <path d="M-114 0 H125 M0 -114 V124" stroke="#52525b" />
                    <text x={135} y={4}>Turning</text>
                    <text y={141} textAnchor="middle">Braking</text>
                    <text x={-8} y={-74} textAnchor="end">Grip limit</text>
                    <text x={-8} y={-58} textAnchor="end">{Math.round(limit)} N</text>
                    <path d={`M${targetX} 0 V${y} H0`} stroke="#a1a1aa" strokeDasharray="3 4" fill="none" />
                    <path d={`M0 0 L${x} ${y}`} stroke={accent} strokeWidth={2.5} />
                    <circle r={3} fill="white" />
                    {over && (
                        <>
                            <path d={`M${x} ${y} H${targetX}`} stroke={accent} strokeDasharray="4 3" />
                            <circle cx={targetX} cy={y} r={5} fill={surface} stroke={accent} strokeWidth={1.5} />
                        </>
                    )}
                    <circle cx={x} cy={y} r={5} fill={accent} />
                </g>
            </svg>
            <Slider label="Braking" min={0} max={100} value={percent} onChange={setPercent} format={v => v + "%"} />
            <div aria-live="polite" className="mt-3 text-center text-sm text-zinc-300">
                {over ? `Only ${Math.round(available)} N left to turn. The turn needs 525 N.`
                    : `${Math.round(available)} N available. The turn needs 525 N.`}
            </div>
        </div>
    );
}
