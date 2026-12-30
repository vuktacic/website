"use client";

import { useState } from "react";
import raw from "@/content/data/ski/ski-figures.json";
import { Controls, Legend } from "../controls";
import { Line, type Spot } from "../marks";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";
import { COMPACT, accent, palette, quiet, surface, text } from "../tokens";

const cfg = raw.cypressLayers;
const track = cfg.track as Spot[];
const shortcut = cfg.shortcut as [Spot, Spot];
const treePoint = cfg.treePoint as Spot;

export default function SkiCypressLayersFigure() {
    const [showGround, setShowGround] = useState(true);
    const [showCanopy, setShowCanopy] = useState(true);
    const [showTrails, setShowTrails] = useState(true);

    const toggleClass =
        "cursor-pointer py-1.5 text-zinc-500 underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-300 hover:text-[#ffa1ad] aria-pressed:text-white aria-pressed:decoration-[#ffa1ad]";

    return (
        <Sized>
            {(width) => (
                <>
                    <Controls>
                        <button type="button" aria-pressed={showGround} onClick={() => setShowGround((v) => !v)} className={toggleClass}>
                            bare ground
                        </button>
                        <button type="button" aria-pressed={showCanopy} onClick={() => setShowCanopy((v) => !v)} className={toggleClass}>
                            canopy (trees)
                        </button>
                        <button type="button" aria-pressed={showTrails} onClick={() => setShowTrails((v) => !v)} className={toggleClass}>
                            trail boundaries
                        </button>
                    </Controls>
                    <Legend
                        keys={[
                            { name: "recorded GPS track", color: accent },
                            { name: "bare-ground shortcut", color: palette[2] },
                            { name: "canopy", color: "#2d6a47", shape: "square" },
                            { name: "mapped trail", color: palette[1], shape: "square" },
                        ]}
                    />
                    <Plot
                        equal
                        change={0}
                        width={width}
                        height={width < COMPACT ? 240 : 340}
                        x={{ domain: cfg.domainX as [number, number], label: "east (local crop)", unit: "m" }}
                        y={{ domain: cfg.domainY as [number, number], label: "north", unit: "m" }}
                        label="Fixed crop of Cypress Bowl toggling bare-earth elevation, LiDAR canopy, and trail boundaries"
                    >
                        <LayersMarks showGround={showGround} showCanopy={showCanopy} showTrails={showTrails} />
                    </Plot>
                    <p className="mt-1 text-[11px] text-zinc-500">
                        LiDAR: OGL – Metro Vancouver &amp; OGL – Canada. Trails: © OpenStreetMap contributors (ODbL).
                    </p>
                </>
            )}
        </Sized>
    );
}

function LayersMarks({ showGround, showCanopy, showTrails }: { showGround: boolean; showCanopy: boolean; showTrails: boolean }) {
    const { x, y } = usePlot();
    const place = ([a, b]: Spot): Spot => [x(a), y(b)];
    const x0 = x(cfg.domainX[0]);
    const y0 = y(cfg.domainY[1]);
    const w = x(cfg.domainX[1]) - x0;
    const h = y(cfg.domainY[0]) - y0;
    const [cx, cy] = place(treePoint);

    return (
        <>
            <rect x={x0} y={y0} width={w} height={h} fill={surface} />
            {showGround && (
                <image href="/projects/ski/layer-ground.webp" x={x0} y={y0} width={w} height={h} preserveAspectRatio="none" />
            )}
            {showTrails && (
                <image href="/projects/ski/layer-trails.png" x={x0} y={y0} width={w} height={h} preserveAspectRatio="none" />
            )}
            {showCanopy && (
                <image href="/projects/ski/layer-canopy.png" x={x0} y={y0} width={w} height={h} preserveAspectRatio="none" />
            )}
            <AxisY />
            <AxisX />

            {/* Bare-elevation shortcut dashed line */}
            <Line points={shortcut.map(place)} color={palette[2]} dash="5 4" />
            {/* Recorded local track curving cleanly around trees */}
            <Line points={track.map(place)} color={accent} />

            {/* Point where bare ground alone allows a shortcut through trees */}
            <circle cx={cx} cy={cy} r={6} fill={showCanopy ? palette[2] : quiet} stroke={surface} strokeWidth={2} />
            <text x={cx + 10} y={cy - 6} className={text.value}>
                {showCanopy ? "blocked by trees" : "looks skiable on bare ground"}
            </text>
        </>
    );
}
