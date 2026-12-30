"use client";

import { useState } from "react";
import { Slider } from "../controls";
import { accent, palette } from "../tokens";

function Arrow({ x, y, angle, length, color = "#d4d4d8" }: {
    x: number; y: number; angle: number; length: number; color?: string;
}) {
    if (length <= 0) return null;
    const tip = Math.min(7, length);
    return (
        <g transform={`translate(${x} ${y}) rotate(${angle})`} fill={color}>
            <path d={`M0 0 H${length - tip / 2}`} stroke={color} strokeWidth={2} />
            <path d={`M${length} 0 l-${tip} -4 v8 Z`} />
        </g>
    );
}

export default function SkiGrip() {
    const [speed, setSpeed] = useState(15);
    const [radius, setRadius] = useState(30);
    const [braking, setBraking] = useState(40);

    // skier/rl.py, evaluated along the fall line with no slip.
    const mass = 70;
    const weight = mass * 9.81;
    const normal = weight * Math.cos(Math.PI / 9);
    const limit = normal; // grip coefficient 1
    const brake = limit * braking / 100;
    const available = Math.sqrt(Math.max(0, limit ** 2 - brake ** 2));
    const demand = mass * speed ** 2 / radius;
    const lateral = Math.min(demand, available);
    const drag = 0.5 * 1.1 * 0.4375 * speed ** 2;
    const over = demand > available;
    const force = (n: number) => Math.round(n) + " N";

    return (
        <div className="mx-auto max-w-[540px] tabular-nums">
            <svg viewBox="0 0 380 305" className="block w-full" role="img"
                aria-label="Side and overhead views of a skier moving downhill to the right. Arrow lengths are schematic.">
                <g fill="#e4e4e7" fontSize={13}>
                    <text x={4} y={17} fill="#a1a1aa">Side view</text>
                    <g transform="translate(180 92) rotate(20)">
                        <path d="M-160 0 H170" stroke="#52525b" />
                        <path d="M-54 -3 H50 q8 0 10 -6" fill="none" stroke="white" strokeWidth={3} />
                        <path d="M0 -4 L11 -22 L-6 -35 L8 -54" fill="none" stroke="#a1a1aa" strokeWidth={6} strokeLinejoin="round" />
                        <circle cx={12} cy={-62} r={6} fill="white" />
                        <Arrow x={-7} y={-35} angle={180} length={38 + drag * 0.23} />
                        <Arrow x={23} y={-4} angle={-90} length={75} />
                        <Arrow x={-6} y={-35} angle={70} length={96} />
                    </g>
                    <text x={5} y={65}>Air drag</text>
                    <text x={5} y={81} fill="#a1a1aa">{force(drag)}</text>
                    <text x={236} y={25}>Normal force</text>
                    <text x={236} y={41} fill="#a1a1aa">{force(normal)}</text>
                    <text x={175} y={153} textAnchor="end">Weight · {force(weight)}</text>
                    <path d="M4 171 H376" stroke="#27272a" />
                    <text x={4} y={193} fill="#a1a1aa">From above</text>
                    <path d="M145 259 h95 M145 278 h95" stroke="#a1a1aa" strokeWidth={5} strokeLinecap="round" />
                    <Arrow x={190} y={259} angle={180} length={135 * braking / 100} color={palette[1]} />
                    <Arrow x={190} y={278} angle={180} length={31} />
                    <Arrow x={190} y={268} angle={-90} length={84 * lateral / limit} color={accent} />
                    <text x={5} y={246} fill={palette[1]}>Braking · {force(brake)}</text>
                    <text x={5} y={299}>Glide resistance · {force(0.04 * normal)}</text>
                    <text x={205} y={207} fill={accent}>Turning force</text>
                    <text x={205} y={224} fill={accent}>{force(lateral)}</text>
                    <text x={258} y={274} fill="#a1a1aa">Downhill →</text>
                </g>
            </svg>
            <div className="my-5 grid gap-2">
                <Slider label="Speed" min={5} max={30} value={speed} onChange={setSpeed} format={v => v + " m/s"} />
                <Slider label="Turn radius" min={5} max={80} value={radius} onChange={setRadius} format={v => v + " m"} />
                <Slider label="Braking" min={0} max={100} value={braking} onChange={setBraking} format={v => v + "%"} />
            </div>
            <div aria-live="polite" className="text-sm">
                <span style={{ color: over ? accent : "white" }}>{over ? "Too little grip to hold this turn." : "Within the grip limit."}</span>
                <div className="mt-1 text-zinc-400">Turning force required {force(demand)} · available {force(available)}</div>
            </div>
        </div>
    );
}
