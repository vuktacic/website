"use client";

import { useState } from "react";
import raw from "@/content/data/ski/ski-figures.json";
import { Choice, Controls } from "../controls";
import { accent, palette } from "../tokens";

const data = raw.cypressLayers;
const modes = ["Trees", "Bare ground"] as const;
const height = data.domainY[1];
const points = (line: number[][]) => line.map(([x, y]) => [x, height - y].join(",")).join(" ");

export default function SkiCypressLayersFigure() {
    const [mode, setMode] = useState<(typeof modes)[number]>(modes[0]);
    const enabled = mode === modes[0];
    const [x, y] = data.treePoint;

    return (
        <div className="mx-auto max-w-[600px]">
            <Controls>
                <Choice label="Terrain" options={modes} value={mode} onChange={setMode} />
            </Controls>
            <svg className="block w-full" viewBox={`0 0 ${data.domainX[1]} ${height}`} role="img"
                aria-label={enabled ? "The shortcut crosses the trees beside my GPS track" : "My GPS track and a shortcut on bare ground"}>
                <image href="/projects/ski/layer-ground.webp" width="100%" height="100%" preserveAspectRatio="none" />
                {enabled && <image href="/projects/ski/layer-canopy.png" width="100%" height="100%" preserveAspectRatio="none" />}
                <polyline points={points(data.track)} fill="none" stroke={accent} strokeWidth={2} />
                <polyline points={points(data.shortcut)} fill="none" stroke="white" strokeWidth={1.3} strokeDasharray="4 3" />
                {enabled && <circle cx={x} cy={height - y} r={3.5} fill={palette[2]} stroke="white" />}
            </svg>
        </div>
    );
}
