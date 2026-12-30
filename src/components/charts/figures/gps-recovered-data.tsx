"use client";

import Plot, { AxisX, Sized, usePlot } from "../plot";
import { COMPACT, accent, quiet, text } from "../tokens";

const BEFORE_H = 5.06;
const AFTER_H = 12.64;
const GAIN_H = 7.58;

export default function GpsRecoveredDataFigure() {
    return (
        <Sized>
            {(width) => {
                const compact = width < COMPACT;
                return (
                    <>
                        <Plot
                            change={0}
                            width={width}
                            height={compact ? 148 : 136}
                            x={{ domain: [0, 14.5], label: "continuous 1 Hz skiing (hours)", ticks: [0, 4, 8, 12] }}
                            margin={{ left: compact ? 8 : 168, right: 56, top: 28, bottom: 42 }}
                            label="Continuous 1 Hz skiing increased from 5.06 hours to 12.64 hours (+7.58 hours net gain)"
                        >
                            <HoursBars compact={compact} />
                        </Plot>

                        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-zinc-800/80 pt-3 text-xs">
                            <span className="text-zinc-400">Cypress Mountain training examples (count)</span>
                            <span className="tabular-nums text-zinc-300">
                                <span className="text-zinc-400">1,530</span>
                                <span className="mx-2 text-zinc-600">→</span>
                                <span className="font-medium text-[#ffa1ad]">3,718</span>
                                <span className="ml-2 text-zinc-500">(+143%)</span>
                            </span>
                        </div>
                    </>
                );
            }}
        </Sized>
    );
}

function HoursBars({ compact }: { compact: boolean }) {
    const { left, top, bottom, x } = usePlot();
    const h = 22;
    const y1 = top + 6;
    const y2 = bottom - h - 6;
    const x0 = x(0);
    const xBefore = x(BEFORE_H);
    const xAfter = x(AFTER_H);
    const bracketY = y1 - 8;

    return (
        <>
            <AxisX grid />
            {/* Net gain bracket spanning 5.06 h -> 12.64 h */}
            <path
                d={`M ${xBefore} ${bracketY + 6} V ${bracketY} H ${xAfter} V ${bracketY + 6}`}
                fill="none"
                stroke={accent}
                strokeWidth={1.25}
            />
            <text x={(xBefore + xAfter) / 2} y={bracketY - 6} textAnchor="middle" className="fill-[#ffa1ad] text-xs font-medium tabular-nums">
                {`+${GAIN_H.toFixed(2)} h net gain`}
            </text>

            {/* Reference dashed guide from 5.06 h down to second bar */}
            <line x1={xBefore} y1={y1 + h} x2={xBefore} y2={y2 + h} stroke={quiet} strokeWidth={1} strokeDasharray="3 3" opacity={0.65} />

            {/* Original 5.06 h bar */}
            <rect x={x0} y={y1} width={xBefore - x0} height={h} fill={quiet} rx={2} />
            <text x={xBefore + 8} y={y1 + h / 2} dy="0.32em" className={text.tick}>
                {`${BEFORE_H.toFixed(2)} h`}
            </text>
            {compact ? (
                <text x={x0 + 6} y={y1 + h / 2} dy="0.32em" className="fill-zinc-950 text-[11px] font-medium">original</text>
            ) : (
                <text x={left - 12} y={y1 + h / 2} dy="0.32em" textAnchor="end" className={text.note}>original continuous (1 Hz)</text>
            )}

            {/* Reconstructed 12.64 h bar */}
            <rect x={x0} y={y2} width={xAfter - x0} height={h} fill={accent} rx={2} />
            <text x={xAfter + 8} y={y2 + h / 2} dy="0.32em" className={text.value}>
                {`${AFTER_H.toFixed(2)} h`}
            </text>
            {compact ? (
                <text x={x0 + 6} y={y2 + h / 2} dy="0.32em" className="fill-zinc-950 text-[11px] font-medium">reconstructed + filtered</text>
            ) : (
                <text x={left - 12} y={y2 + h / 2} dy="0.32em" textAnchor="end" className={text.value}>after reconstruction</text>
            )}
        </>
    );
}
