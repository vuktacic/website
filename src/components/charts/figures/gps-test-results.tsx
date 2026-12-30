"use client";

import { Legend } from "../controls";
import Plot, { AxisX, Sized, usePlot } from "../plot";
import { COMPACT, accent, quiet, surface, text } from "../tokens";

type MetricRow = {
    name: string;
    unit: string;
    interp: number;
    net: number;
    domain: [number, number];
    digits: number;
    delta: string;
};

const METRICS: MetricRow[] = [
    { name: "Position", unit: "m", interp: 0.174, net: 0.282, domain: [0, 0.35], digits: 3, delta: "+62%" },
    { name: "Velocity vector", unit: "m/s", interp: 0.824, net: 0.591, domain: [0, 1.0], digits: 3, delta: "−28%" },
    { name: "Speed", unit: "m/s", interp: 0.242, net: 0.213, domain: [0, 0.30], digits: 3, delta: "−12%" },
    { name: "Heading", unit: "°", interp: 2.700, net: 1.805, domain: [0, 3.2], digits: 3, delta: "−33%" },
];

export default function GpsTestResultsFigure() {
    return (
        <Sized>
            {(width) => {
                const compact = width < COMPACT;
                const labelW = compact ? 0 : 122;

                return (
                    <>
                        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4">
                            <Legend
                                keys={[
                                    { name: "interpolation (cubic + polar)", color: quiet, shape: "dot" },
                                    { name: "Gaussian neural network", color: accent, shape: "dot" },
                                ]}
                            />
                            <span className="mb-3 text-xs text-zinc-500">median absolute error · lower is better</span>
                        </div>

                        <div className="space-y-3">
                            {METRICS.map((m) => (
                                <div key={m.name}>
                                    {compact && (
                                        <div className="mb-1 flex items-baseline justify-between text-xs">
                                            <span className="text-zinc-200">{`${m.name} (${m.unit})`}</span>
                                            <span className="tabular-nums text-zinc-400">{m.delta}</span>
                                        </div>
                                    )}
                                    <Plot
                                        change={0}
                                        width={width}
                                        height={compact ? 50 : 54}
                                        x={{ domain: m.domain, ticks: [0, m.domain[1] / 2, m.domain[1]] }}
                                        margin={{ left: labelW, right: compact ? 8 : 54, top: 8, bottom: 24 }}
                                        label={`${m.name} median absolute error: interpolation ${m.interp.toFixed(m.digits)} ${m.unit}, neural network ${m.net.toFixed(m.digits)} ${m.unit}`}
                                    >
                                        <MetricDots row={m} compact={compact} />
                                    </Plot>
                                </div>
                            ))}
                        </div>
                    </>
                );
            }}
        </Sized>
    );
}

function MetricDots({ row, compact }: { row: MetricRow; compact: boolean }) {
    const { left, right, top, bottom, x } = usePlot();
    const cy = (top + bottom) / 2;
    const xI = x(row.interp);
    const xN = x(row.net);
    const netHigher = row.net > row.interp;
    const fmt = (v: number) => `${v.toFixed(row.digits)}${row.unit === "°" ? "°" : ` ${row.unit}`}`;

    return (
        <>
            <AxisX grid />
            {!compact && (
                <text x={0} y={cy} dy="0.32em" className={text.note}>
                    {`${row.name} (${row.unit})`}
                </text>
            )}
            <line x1={Math.min(xI, xN)} y1={cy} x2={Math.max(xI, xN)} y2={cy} stroke={quiet} strokeWidth={2} />
            <circle cx={xI} cy={cy} r={5} fill={quiet} stroke={surface} strokeWidth={1.5} />
            <circle cx={xN} cy={cy} r={5.5} fill={accent} stroke={surface} strokeWidth={1.5} />

            <text
                x={xI + (netHigher ? -10 : 10)}
                y={cy}
                dy="0.32em"
                textAnchor={netHigher ? "end" : "start"}
                className={text.tick}
            >
                {fmt(row.interp)}
            </text>
            <text
                x={xN + (netHigher ? 10 : -10)}
                y={cy}
                dy="0.32em"
                textAnchor={netHigher ? "start" : "end"}
                className={text.value}
            >
                {fmt(row.net)}
            </text>
            {!compact && (
                <text x={right + 48} y={cy} dy="0.32em" textAnchor="end" className={text.tick}>
                    {row.delta}
                </text>
            )}
            {/* Subtle left axis line */}
            <line x1={left} y1={top} x2={left} y2={bottom} stroke="#3f3f46" strokeWidth={1} />
        </>
    );
}
