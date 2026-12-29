"use client";

import { format } from "d3-format";
import { Legend } from "../controls";
import { Bars, Points } from "../marks";
import Plot, { Sized, usePlot } from "../plot";
import { domainOf, formatter, textWidth, type Axis } from "../scale";
import { COMPACT, accent, quiet, text } from "../tokens";

export type CompareChartProps = {
    data: { name: string; before: number; after: number }[];
    value?: Axis;
    /** What the two ends are called. */
    names?: [before: string, after: string];
    label?: string;
};

const change = format("+.0%");

/** Before and after for several things at once: a grey dot, a pink dot, and the change written out. */
export default function CompareChart({ data, value = {}, names = ["before", "after"], label }: CompareChartProps) {
    const domain = domainOf({ zero: true, ...value }, data.flatMap(({ before, after }) => [before, after]), { round: false });
    const write = formatter(value, domain);
    const rows = data.map((row) => ({ ...row, from: write(row.before), to: write(row.after), change: row.before ? change((row.after - row.before) / Math.abs(row.before)) : "" }));

    return (
        <Sized>
            {(width) => {
                const above = width < COMPACT;
                const longest = (pick: (row: (typeof rows)[number]) => string) => Math.ceil(Math.max(...rows.map((row) => textWidth(pick(row)))));
                const values = Math.max(longest((row) => row.from), longest((row) => row.to)) + 14;
                return (
                    <>
                        <Legend keys={[{ name: names[0], color: quiet, shape: "dot" }, { name: names[1], color: accent, shape: "dot" }]} />
                        <Plot width={width} height={8 + rows.length * (above ? 48 : 36)} x={{ domain }} margin={{ left: (above ? 0 : longest((row) => row.name) + 16) + values, right: values + longest((row) => row.change) + 16, top: 4, bottom: 4 }} label={label}>
                            <Rows rows={rows} above={above} />
                        </Plot>
                    </>
                );
            }}
        </Sized>
    );
}

type RowsProps = { rows: { name: string; before: number; after: number; from: string; to: string; change: string }[]; above: boolean };

function Rows({ rows, above }: RowsProps) {
    const { width, top, bottom, x } = usePlot();
    const row = (bottom - top) / rows.length;
    const at = (i: number) => top + row * i + (above ? row - 14 : row / 2);

    return (
        <g>
            <Bars from="left" bars={rows.map(({ before, after }, i) => ({ x: Math.min(x(before), x(after)), y: at(i) - 0.75, width: Math.abs(x(after) - x(before)), height: 1.5, color: quiet }))} />
            <Points points={rows.map(({ before }, i) => [x(before), at(i)])} color={quiet} radius={4.5} ring />
            <Points points={rows.map(({ after }, i) => [x(after), at(i)])} radius={4.5} ring />
            {rows.map(({ name, before, after, from, to, change: by }, i) => {
                const grew = after >= before;
                return (
                    <g key={name}>
                        <text x={0} y={above ? at(i) - 18 : at(i)} dy={above ? 0 : "0.32em"} className={text.note}>{name}</text>
                        <text x={x(before) + (grew ? -10 : 10)} y={at(i)} dy="0.32em" textAnchor={grew ? "end" : "start"} className={text.tick}>{from}</text>
                        <text x={x(after) + (grew ? 10 : -10)} y={at(i)} dy="0.32em" textAnchor={grew ? "start" : "end"} className={text.value}>{to}</text>
                        <text x={width} y={above ? at(i) - 18 : at(i)} dy={above ? 0 : "0.32em"} textAnchor="end" className={text.tick}>{by}</text>
                    </g>
                );
            })}
        </g>
    );
}
