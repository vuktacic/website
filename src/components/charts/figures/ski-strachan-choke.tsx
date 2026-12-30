"use client";

import { useState } from "react";
import raw from "@/content/data/ski/ski-figures.json";
import { Choice, Controls } from "../controls";
import { accent, palette } from "../tokens";

const data = raw.strachanChoke;
const modes = ["Backup on", "Backup off"] as const;
const height = data.domainY[1];
const points = (line: number[][]) => line.map(([x, y]) => [x, height - y].join(",")).join(" ");

export default function SkiStrachanChokeFigure() {
    const [mode, setMode] = useState<(typeof modes)[number]>(modes[0]);
    const enabled = mode === modes[0];
    const [x, y] = enabled ? data.guardedStop : data.firstFlag;
    const line = enabled ? data.guarded : data.pure.slice(0, Math.round(data.firstFlagS * 5) + 1);
    const color = enabled ? palette[1] : accent;

    return (
        <div className="mx-auto max-w-[600px]">
            <Controls>
                <Choice label="Controller" options={modes} value={mode} onChange={setMode} />
            </Controls>
            <svg className="block w-full" viewBox={`0 0 ${data.domainX[1]} ${height}`} role="img"
                aria-label={enabled ? "The backup stops the skier before the trees" : "The unassisted skier clips flagged terrain"}>
                <image href="/projects/ski/strachan-choke.webp" width="100%" height="100%" preserveAspectRatio="none" />
                <polyline points={points(line)} fill="none" stroke={color} strokeWidth={1.25} />
                <circle cx={x} cy={height - y} r={1.9} fill={color} stroke="white" strokeWidth={0.6} />
                <text x={x - 4} y={height - y + 1.7} textAnchor="end" fontSize={5.5} fill="white"
                    stroke="#101114" strokeWidth={1.4} paintOrder="stroke">
                    {enabled ? "Stopped" : "First contact"}
                </text>
            </svg>
        </div>
    );
}
