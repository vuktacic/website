"use client";

import { Sized } from "../plot";
import { COMPACT, accent, palette, quiet, rule, text } from "../tokens";

const ROWS = [
    { k: 0, label: "0 extra pairs", loss: 0.6529, share: 100.0, highlight: false },
    { k: 1, label: "1 extra pair", loss: 0.6217, share: 83.5, highlight: true },
    { k: 2, label: "2 extra pairs", loss: 0.6156, share: 72.4, highlight: false },
] as const;

export default function GpsContextTradeoffFigure() {
    return (
        <Sized>
            {(width) => {
                const compact = width < COMPACT;
                const rowH = 44;
                const top = 26;
                const lossMin = 0.58;
                const lossMax = 0.68;

                if (compact) {
                    const padL = 104;
                    const padR = 56;
                    const span = Math.max(120, width - padL - padR);
                    const lx = (v: number) => padL + ((v - lossMin) / (lossMax - lossMin)) * span;
                    const sx = (v: number) => padL + (v / 100) * span;
                    const gapY = top + ROWS.length * rowH + 34;
                    const totalH = gapY + ROWS.length * rowH + 12;

                    return (
                        <svg width={width} height={totalH} role="img" aria-label="Validation loss and usable gap share for 0, 1, and 2 extra context pairs" className="block overflow-visible select-none">
                            <text x={padL} y={14} className={text.tick}>validation loss (lower is better)</text>
                            <line x1={padL} y1={top} x2={padL} y2={top + ROWS.length * rowH - 8} className={rule.axis} />
                            {ROWS.map((r, i) => {
                                const cy = top + i * rowH + 16;
                                const col = r.highlight ? accent : quiet;
                                return (
                                    <g key={r.k}>
                                        <text x={0} y={cy - 4} className={r.highlight ? text.value : text.note}>{r.label}</text>
                                        <MiniStrip x={0} y={cy + 9} k={r.k} />
                                        <rect x={padL} y={cy - 8} width={Math.max(4, lx(r.loss) - padL)} height={16} fill={col} />
                                        <text x={lx(r.loss) + 8} y={cy} dy="0.32em" className={r.highlight ? text.value : text.tick}>{r.loss.toFixed(4)}</text>
                                    </g>
                                );
                            })}

                            <text x={padL} y={gapY - 12} className={text.tick}>usable share of 12,100 real gaps</text>
                            <line x1={padL} y1={gapY} x2={padL} y2={gapY + ROWS.length * rowH - 8} className={rule.axis} />
                            {ROWS.map((r, i) => {
                                const cy = gapY + i * rowH + 16;
                                const col = r.highlight ? accent : quiet;
                                return (
                                    <g key={r.k}>
                                        <text x={0} y={cy} dy="0.32em" className={r.highlight ? text.value : text.note}>{r.label}</text>
                                        <rect x={padL} y={cy - 8} width={Math.max(4, sx(r.share) - padL)} height={16} fill={col} />
                                        <text x={sx(r.share) + 8} y={cy} dy="0.32em" className={r.highlight ? text.value : text.tick}>{`${r.share.toFixed(1)}%`}</text>
                                    </g>
                                );
                            })}
                        </svg>
                    );
                }

                const labelW = 148;
                const gutter = 34;
                const panelW = (width - labelW - gutter) / 2;
                const barW = panelW - 56;
                const p1X = labelW;
                const p2X = labelW + panelW + gutter;
                const lx = (v: number) => p1X + ((v - lossMin) / (lossMax - lossMin)) * barW;
                const sx = (v: number) => p2X + (v / 100) * barW;
                const totalH = top + ROWS.length * rowH + 14;

                return (
                    <svg width={width} height={totalH} role="img" aria-label="Validation loss and usable gap share for 0, 1, and 2 extra context pairs" className="block overflow-visible select-none">
                        <text x={p1X} y={14} className={text.tick}>validation loss (lower is better)</text>
                        <text x={p2X} y={14} className={text.tick}>usable share of 12,100 real gaps</text>

                        <line x1={p1X} y1={top} x2={p1X} y2={top + ROWS.length * rowH - 8} className={rule.axis} />
                        <line x1={p2X} y1={top} x2={p2X} y2={top + ROWS.length * rowH - 8} className={rule.axis} />

                        {ROWS.map((r, i) => {
                            const cy = top + i * rowH + 18;
                            const col = r.highlight ? accent : quiet;
                            return (
                                <g key={r.k}>
                                    <text x={0} y={cy - 5} className={r.highlight ? text.value : text.note}>{r.label}</text>
                                    <MiniStrip x={0} y={cy + 9} k={r.k} />

                                    <rect x={p1X} y={cy - 9} width={Math.max(4, lx(r.loss) - p1X)} height={18} fill={col} />
                                    <text x={lx(r.loss) + 8} y={cy} dy="0.32em" className={r.highlight ? text.value : text.tick}>{r.loss.toFixed(4)}</text>

                                    <rect x={p2X} y={cy - 9} width={Math.max(4, sx(r.share) - p2X)} height={18} fill={col} />
                                    <text x={sx(r.share) + 8} y={cy} dy="0.32em" className={r.highlight ? text.value : text.tick}>{`${r.share.toFixed(1)}%`}</text>
                                </g>
                            );
                        })}
                    </svg>
                );
            }}
        </Sized>
    );
}

function MiniStrip({ x, y, k }: { x: number; y: number; k: 0 | 1 | 2 }) {
    const step = 12;
    const center = 3;
    const positions = [0, 1, 2, 3, 4, 5, 6];
    return (
        <g>
            <line x1={x + (center - 1 - k) * step} y1={y} x2={x + (center + 1 + k) * step} y2={y} stroke="#3f3f46" strokeWidth={1.25} />
            {positions.map((pos) => {
                const dist = Math.abs(pos - center);
                if (dist === 0) {
                    return <circle key={pos} cx={x + pos * step} cy={y} r={2.8} fill={accent} />;
                }
                const active = dist <= 1 + k;
                if (!active) {
                    return <circle key={pos} cx={x + pos * step} cy={y} r={1.8} fill="#27272a" />;
                }
                return <circle key={pos} cx={x + pos * step} cy={y} r={2.8} fill={dist === 1 ? palette[1] : "#d4d4d8"} />;
            })}
        </g>
    );
}
