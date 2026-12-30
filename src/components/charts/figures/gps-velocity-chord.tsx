"use client";

import { useRef, useState } from "react";
import { Choice, Controls, Slider } from "../controls";
import Plot, { Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, quiet, rule, text } from "../tokens";

const SPEED = 15;
const MODES = ["vector average", "polar interpolation"] as const;
type Mode = (typeof MODES)[number];

export default function GpsVelocityChordFigure() {
    const [angle, setAngle] = useState(90);
    const [mode, setMode] = useState<Mode>("vector average");

    const rad = (angle * Math.PI) / 180;
    const avgSpeed = SPEED * Math.cos(rad / 2);
    const polarSpeed = SPEED;
    const ambiguous = angle === 180;

    return (
        <Sized>
            {(width) => (
                <>
                    <Controls>
                        <Choice label="interpolation" options={MODES} value={mode} onChange={setMode} />
                    </Controls>
                    <div className="mb-3">
                        <Slider
                            label="heading change"
                            min={0}
                            max={180}
                            step={1}
                            value={angle}
                            onChange={setAngle}
                            format={(v) => `${v}°`}
                        />
                    </div>
                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 270 : 320}
                        x={{ domain: [-18.5, 18.5] }}
                        y={{ domain: [-18.5, 18.5] }}
                        margin={{ left: 16, right: 16, top: 40, bottom: 20 }}
                        label={`Velocity vector interpolation at ${angle} degrees`}
                    >
                        <VelocityPlayground
                            angle={angle}
                            mode={mode}
                            avgSpeed={avgSpeed}
                            polarSpeed={polarSpeed}
                            ambiguous={ambiguous}
                            onAngleChange={setAngle}
                        />
                    </Plot>
                </>
            )}
        </Sized>
    );
}

type PlaygroundProps = {
    angle: number;
    mode: Mode;
    avgSpeed: number;
    polarSpeed: number;
    ambiguous: boolean;
    onAngleChange: (next: number) => void;
};

function VelocityPlayground({ angle, mode, avgSpeed, polarSpeed, ambiguous, onAngleChange }: PlaygroundProps) {
    const { x, y, left, right, top } = usePlot();
    const dragging = useRef(false);

    const ox = x(0);
    const oy = y(0);
    const rPx = Math.abs(x(SPEED) - ox);

    const rad = (angle * Math.PI) / 180;
    const v1x = x(SPEED);
    const v1y = oy;
    const v2x = x(SPEED * Math.cos(rad));
    const v2y = y(SPEED * Math.sin(rad));

    const midCartX = (v1x + v2x) / 2;
    const midCartY = (v1y + v2y) / 2;
    const midPolX = x(SPEED * Math.cos(rad / 2));
    const midPolY = y(SPEED * Math.sin(rad / 2));

    const activeX = mode === "polar interpolation" ? midPolX : midCartX;
    const activeY = mode === "polar interpolation" ? midPolY : midCartY;

    const updateFromPointer = (event: React.PointerEvent<SVGCircleElement>) => {
        const svg = event.currentTarget.ownerSVGElement;
        if (!svg) return;
        const rect = svg.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        const deg = Math.round((Math.atan2(oy - py, px - ox) * 180) / Math.PI);
        const clamped = Math.max(0, Math.min(180, deg < 0 ? (deg < -90 ? 180 : 0) : deg));
        onAngleChange(clamped);
    };

    return (
        <g>
            {/* Reference axes & 15 m/s speed circle */}
            <line x1={ox - rPx - 10} y1={oy} x2={ox + rPx + 10} y2={oy} className={rule.grid} />
            <line x1={ox} y1={oy - rPx - 10} x2={ox} y2={oy + rPx + 10} className={rule.grid} />
            <circle cx={ox} cy={oy} r={rPx} fill="none" stroke={quiet} strokeWidth={1.25} strokeDasharray="4 4" opacity={0.65} />
            <text x={ox + rPx * 0.72} y={oy + rPx * 0.72 + 12} className={text.tick}>15.0 m/s circle</text>

            {/* Chord connecting v1 and v2 */}
            <line x1={v1x} y1={v1y} x2={v2x} y2={v2y} stroke={quiet} strokeWidth={1.5} strokeDasharray="3 3" />

            {/* Endpoint velocity vectors */}
            <Arrow x1={ox} y1={oy} x2={v1x} y2={v1y} color="#d4d4d8" />
            <Arrow x1={ox} y1={oy} x2={v2x} y2={v2y} color="#d4d4d8" />

            {/* Midpoint estimate vector */}
            {!ambiguous && (
                <Arrow x1={ox} y1={oy} x2={activeX} y2={activeY} color={mode === "polar interpolation" ? accent : palette[1]} />
            )}

            {/* Ghost marker for the other mode */}
            {!ambiguous && (
                <circle
                    cx={mode === "polar interpolation" ? midCartX : midPolX}
                    cy={mode === "polar interpolation" ? midCartY : midPolY}
                    r={4}
                    fill="none"
                    stroke={quiet}
                    strokeWidth={1.5}
                />
            )}

            {/* Active midpoint dot */}
            {!ambiguous && (
                <circle cx={activeX} cy={activeY} r={5} fill={mode === "polar interpolation" ? accent : palette[1]} />
            )}

            {/* Draggable handle on second vector tip */}
            <circle
                cx={v2x}
                cy={v2y}
                r={14}
                fill="transparent"
                className="cursor-grab active:cursor-grabbing"
                style={{ touchAction: "none" }}
                onPointerDown={(e) => {
                    dragging.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateFromPointer(e);
                }}
                onPointerMove={(e) => {
                    if (dragging.current) updateFromPointer(e);
                }}
                onPointerUp={() => {
                    dragging.current = false;
                }}
            />
            <circle cx={v2x} cy={v2y} r={4.5} fill="#ffffff" pointerEvents="none" />
            <text x={v1x + 8} y={v1y + 4} className={text.note}>v₁</text>
            <text x={v2x + (v2x >= ox ? 8 : -16)} y={v2y - 8} className={text.note}>v₂ (drag)</text>

            {/* Speed readouts */}
            <text x={left} y={top + 4} className={text.tick}>
                {`average: ${avgSpeed.toFixed(1)} m/s`}
            </text>
            <text x={left} y={top + 22} className={text.value}>
                {((1 - avgSpeed / SPEED) * 100).toFixed(1)}% drop
            </text>
            <text x={right} y={top + 4} textAnchor="end" className={mode === "polar interpolation" ? text.value : text.tick}>
                {`polar: ${ambiguous ? "ambiguous" : `${polarSpeed.toFixed(1)} m/s`}`}
            </text>
            {ambiguous && (
                <text x={ox} y={oy - 14} textAnchor="middle" className="fill-[#ffa1ad] text-xs font-medium">
                    180° reversal — left and right turns tie (speed avg = 0.0 m/s)
                </text>
            )}
        </g>
    );
}

function Arrow({ x1, y1, x2, y2, color }: { x1: number; y1: number; x2: number; y2: number; color: string }) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return null;
    const ux = dx / len;
    const uy = dy / len;
    const head = Math.min(9, len * 0.35);
    const bx = x2 - ux * head;
    const by = y2 - uy * head;
    const px = -uy * (head * 0.45);
    const py = ux * (head * 0.45);
    return (
        <g>
            <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={2} strokeLinecap="round" />
            <polygon points={`${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}`} fill={color} />
        </g>
    );
}
