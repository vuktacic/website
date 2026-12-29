"use client";

import { useState } from "react";
import { Legend } from "../controls";
import { Inspect, Tooltip } from "../inspect";
import { Bars, type Bar } from "../marks";
import Plot, { Sized, usePlot } from "../plot";
import { formatter, textWidth, type Axis } from "../scale";
import { COMPACT, colorsOf, rule, text } from "../tokens";

export type StackedChartProps = {
    /** What each bar is made of, in the order they are stacked. */
    parts: string[];
    data: { name: string; values: number[] }[];
    value?: Axis;
    /** Stretches every bar to the full width, to compare make-up instead of size. */
    share?: boolean;
    label?: string;
};

/** Bars split into parts. The part next to the baseline is the only one easy to compare, so put the subject first. */
export default function StackedChart({ parts, data, value = {}, share = false, label }: StackedChartProps) {
    const colors = colorsOf(parts.map(() => ({})));
    const totals = data.map(({ values }) => values.reduce((sum, part) => sum + part, 0));
    const longest = share ? 1 : Math.max(...totals);
    const write = share ? formatter({ format: ".0%" }, [0, 1]) : formatter(value, [0, longest]);
    const rows = data.map(({ name, values }, i) => ({ name, parts: values.map((part) => (share ? part / totals[i] : part)), total: share ? "" : write(totals[i]) }));

    return (
        <Sized>
            {(width) => {
                const above = width < COMPACT;
                const names = above ? 0 : Math.ceil(Math.max(...rows.map(({ name }) => textWidth(name)))) + 16;
                const room = share ? 0 : Math.ceil(Math.max(...rows.map(({ total }) => textWidth(total)))) + 12;
                return (
                    <>
                        <Legend keys={parts.map((name, i) => ({ name, color: colors[i], shape: "square" }))} />
                        <Plot width={width} height={8 + rows.length * (above ? 54 : 40)} x={{ domain: [0, longest] }} margin={{ left: names, right: room, top: 4, bottom: 4 }} label={label}>
                            <Rows rows={rows} parts={parts} colors={colors} write={write} above={above} />
                        </Plot>
                    </>
                );
            }}
        </Sized>
    );
}

type RowsProps = { rows: { name: string; parts: number[]; total: string }[]; parts: string[]; colors: string[]; write: (value: number) => string; above: boolean };

function Rows({ rows, parts, colors, write, above }: RowsProps) {
    const { left, right, top, bottom, x } = usePlot();
    const [active, setActive] = useState<number | null>(null);
    const row = (bottom - top) / rows.length;
    const thick = 22;

    const cells = rows.flatMap(({ name, parts: values }, i) => values.map((value, k) => {
        const from = x(values.slice(0, k).reduce((sum, part) => sum + part, 0));
        // The gap between parts is the page showing through.
        const gap = k < values.length - 1 ? 2 : 0;
        const y = top + row * i + (above ? row - thick - 4 : (row - thick) / 2);
        return { name, part: parts[k], color: colors[k], value, x: from, y, width: Math.max(0, x(value) - x(0) - gap), height: thick };
    }));
    const cell = active === null ? undefined : cells[active];

    return (
        <g>
            <Bars from="left" bars={cells.map(({ part, ...bar }): Bar => ({ ...bar, opacity: cell && cell.part !== part ? 0.35 : 1 }))} />
            {!above && <line x1={left + 0.5} x2={left + 0.5} y1={top} y2={bottom} className={rule.axis} />}
            {rows.map(({ name, total }, i) => {
                const { y } = cells[i * parts.length];
                const last = cells[(i + 1) * parts.length - 1];
                return (
                    <g key={name}>
                        <text x={above ? left : left - 12} y={above ? y - 8 : y + thick / 2} dy={above ? 0 : "0.32em"} textAnchor={above ? "start" : "end"} className={text.note}>{name}</text>
                        <text x={last.x + last.width + 8} y={y + thick / 2} dy="0.32em" className={text.value}>{total}</text>
                    </g>
                );
            })}
            {cells.map(({ value, x: from, y, width }, i) => (textWidth(write(value)) + 14 < width ? <text key={i} x={from + 7} y={y + thick / 2} dy="0.32em" className={text.onMark}>{write(value)}</text> : null))}
            {cell && <Tooltip x={Math.min(right, cell.x + cell.width / 2)} y={cell.y + thick + 18} title={cell.name} rows={[{ name: cell.part, value: write(cell.value), color: cell.color }]} />}
            <Inspect stops={cells.map((bar) => ({ x: bar.x + bar.width / 2, y: bar.y + thick / 2 }))} active={active} onPick={setActive} label="Parts of each bar" describe={(i) => `${cells[i].name}, ${cells[i].part} ${write(cells[i].value)}`} />
        </g>
    );
}
