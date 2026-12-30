"use client";

import { Sized } from "../plot";
import { accent, text } from "../tokens";

const TOP_SHARE = 70.9;
const REST_SHARE = 29.1;

export default function GpsRiskCaptureFigure() {
    return (
        <Sized>
            {(width) => {
                const barH = 34;
                const barY = 26;
                const gap = 3;
                const leftW = ((width - gap) * TOP_SHARE) / 100;
                const rightW = width - gap - leftW;
                const height = barY + barH + 26;

                return (
                    <svg
                        width={width}
                        height={height}
                        role="img"
                        aria-label="Share of held-out test heading errors above 10 degrees: 70.9% in the highest-risk fifth of predictions, 29.1% in the remaining four fifths"
                        className="block overflow-visible select-none"
                    >
                        <text x={0} y={14} className={text.note}>all held-out test heading errors &gt; 10° (100%)</text>

                        <rect x={0} y={barY} width={leftW} height={barH} fill={accent} rx={2} />
                        <rect x={leftW + gap} y={barY} width={rightW} height={barH} fill="#3f3f46" rx={2} />

                        <text x={12} y={barY + barH / 2} dy="0.32em" className="fill-zinc-950 text-xs font-medium tabular-nums">
                            {`${TOP_SHARE.toFixed(1)}% · highest-risk fifth`}
                        </text>
                        {rightW > 110 ? (
                            <text x={leftW + gap + rightW - 10} y={barY + barH / 2} dy="0.32em" textAnchor="end" className="fill-zinc-200 text-xs tabular-nums">
                                {`${REST_SHARE.toFixed(1)}% · other 80%`}
                            </text>
                        ) : (
                            <text x={width} y={barY + barH + 16} textAnchor="end" className={text.tick}>
                                {`${REST_SHARE.toFixed(1)}% in remaining four fifths`}
                            </text>
                        )}
                        <text x={0} y={barY + barH + 16} className={text.tick}>
                            least confident 20% of predictions
                        </text>
                        {rightW > 110 && (
                            <text x={width} y={barY + barH + 16} textAnchor="end" className={text.tick}>
                                remaining four fifths
                            </text>
                        )}
                    </svg>
                );
            }}
        </Sized>
    );
}
