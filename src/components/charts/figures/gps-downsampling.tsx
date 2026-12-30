"use client";

import { useState } from "react";
import { Sized } from "../plot";
import { accent, surface } from "../tokens";

type Point = [number, number];

// Real 1 Hz validation clips from replay.json (clip/gap 0/7, 2/4, 2/6).
// Translated and rotated in metres so the gap endpoints are level.
// Only the middle sample is hidden. Nearby samples give a lead-in and exit.
const turns: Point[][] = [
    [[-30.05,-18.89], [-21.51,-8.60], [-11.42,0], [0.33,2.70], [11.42,0], [19.47,-7.51], [25.28,-17.61]],
    [[-34.49,14.49], [-25.70,6.65], [-14.68,0], [-0.48,-2.35], [14.68,0], [28.25,7.86], [41.04,15.60]],
    [[-40.82,-14.25], [-26.87,-7.08], [-13.71,0], [-0.51,2.50], [13.71,0], [26.88,0.36], [37.18,6.19]],
];
const arrows: Record<string, Point> = {
    ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,1], ArrowDown: [0,-1],
};

export default function GpsDownsamplingFigure() {
    const [index, setIndex] = useState(0);
    return (
        <Sized>
            {width => <Turn key={index} width={width} index={index}
                next={() => setIndex((index + 1) % turns.length)} />}
        </Sized>
    );
}

function Turn({ width, index, next }: { width: number; index: number; next: () => void }) {
    const [guess, setGuess] = useState<Point | null>(null);
    const [shown, setShown] = useState(false);
    const points = turns[index];
    const [tx, ty] = points[3];
    const half = points[4][0];
    const scale = Math.min((width - 24) / (half * 3.7), 15);
    const h = Math.round(114 + scale * 20);
    const x = (v: number) => width / 2 + v * scale;
    const y = (v: number) => h / 2 - v * scale;
    const place = (a: number, b: number) => {
        if (!shown) setGuess([Math.max(-half, Math.min(half, a)), Math.max(-11, Math.min(11, b))]);
    };
    const [gx, gy] = guess ?? [0,0];
    const error = Math.hypot(gx-tx, gy-ty);
    const line = Math.hypot(tx, ty);
    const path = (ps: Point[]) => ps.map(([a,b]) => x(a) + "," + y(b)).join(" ");
    return (
        <div className="text-sm text-zinc-300 tabular-nums">
            <div className="flex items-center justify-between gap-2">
                <span>{shown ? "Where my phone put me" : "Where was I at 1 second?"}</span>
                <span className="text-xs text-zinc-400">{index + 1} / {turns.length}</span>
            </div>
            <svg width={width} height={h} role="group" tabIndex={shown ? -1 : 0}
                aria-label="Missing GPS point. Click to place a guess or use arrow keys to adjust it by half a metre. Press Enter to reveal."
                className="my-2 rounded focus-visible:outline focus-visible:outline-pink-300"
                style={{ cursor: shown ? "default" : "crosshair" }}
                onKeyDown={e => {
                    if (shown) return;
                    if (e.key === "Enter") { e.preventDefault(); setShown(true); return; }
                    const delta = arrows[e.key];
                    if (delta) { e.preventDefault(); place(gx + delta[0]/2, gy + delta[1]/2); }
                }}
                onClick={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    place((e.clientX-rect.left-width/2)/scale, (h/2-e.clientY+rect.top)/scale);
                }}>
                <defs>
                    <pattern id="gps-turn-grid" width={scale*5} height={scale*5} patternUnits="userSpaceOnUse" x={x(0)} y={y(0)}>
                        <path d={`M0 ${scale*5}V0H${scale*5}`} fill="none" stroke="#27272a" />
                    </pattern>
                </defs>
                <rect width={width} height={h} fill="url(#gps-turn-grid)" />
                <line x1={x(-half)} x2={x(half)} y1={y(0)} y2={y(0)} stroke="#a1a1aa" strokeDasharray="4 5" />
                {[points.slice(0,3), points.slice(4)].map((ps,i) => (
                    <g key={i}>
                        <polyline points={path(ps)} fill="none" stroke="#e4e4e7" strokeWidth={2} />
                        {ps.map(([a,b]) => <circle key={a} cx={x(a)} cy={y(b)} r={b===0 ? 5 : 3} fill="white" />)}
                        <text x={x(i ? half : -half)} y={y(0)+(ty>0 ? -15 : 24)} fill="#fafafa" fontSize={13} textAnchor="middle">{i*2} s</text>
                    </g>
                ))}
                {guess && <polyline points={path([points[2],guess,points[4]])} fill="none" stroke="#7dd3fc" strokeWidth={1.5} strokeDasharray="5 3" />}
                {shown && <g>
                    <polyline points={path(points.slice(2,5))} fill="none" stroke={accent} strokeWidth={2.5} />
                    <circle cx={x(tx)} cy={y(ty)} r={5} fill={accent} />
                    <text x={x(tx)} y={y(ty)+(ty>0 ? -16 : 24)} fill={accent} fontSize={13} textAnchor="middle" stroke={surface} strokeWidth={4} paintOrder="stroke">GPS · 1 s</text>
                </g>}
                {guess && <circle cx={x(gx)} cy={y(gy)} r={8} stroke="#7dd3fc" strokeWidth={2} fill="none" />}
                <path d={`M${x(-2.5)} ${h-21}v4h${5*scale}v-4`} fill="none" stroke="#a1a1aa" />
                <text x={x(0)} textAnchor="middle" y={h-4} fill="#a1a1aa" fontSize={11}>5 m</text>
            </svg>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div aria-live="polite" className="flex flex-wrap gap-x-4 gap-y-1">
                    {shown ? <>
                        {guess && <span style={{color:"#7dd3fc"}}>Your error {error.toFixed(1)} m</span>}
                        <span>Straight line {line.toFixed(1)} m off</span>
                    </> : <span>{guess ? "Tap again to adjust." : "Tap the gap to place your guess."}</span>}
                </div>
                <button type="button" onClick={shown ? next : () => setShown(true)}
                    className="cursor-pointer border-b border-pink-300 py-2 text-pink-300">
                    {shown ? (index === turns.length - 1 ? "Start over" : "Next turn →") : "Reveal GPS"}
                </button>
            </div>
        </div>
    );
}
