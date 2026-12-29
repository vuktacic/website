"use client";

import { Bars, type Bar } from "../marks";
import { Reference } from "../notes";
import Plot, { Sized, usePlot } from "../plot";
import { domainOf, formatter, textWidth, type Axis } from "../scale";
import { COMPACT, accent, rule, text } from "../tokens";

export type BarDatum = { name: string; value: number; /** Puts this bar in pink and the rest in grey. */ highlight?: boolean };

export type BarChartProps = {
    data: BarDatum[];
    /** How values are written and how far the bars can reach. */
    value?: Axis;
    /** Columns instead of rows. Falls back to rows when the names don't fit side by side. */
    vertical?: boolean;
    /** A line to measure the bars against, like a target. */
    reference?: { value: number; label: string };
    height?: number;
    label?: string;
};

/** The grey bars are measured against. */
const REST = "#52525c";

/** Compares amounts. Every bar carries its value, so there is no axis to read across. */
export default function BarChart({ data, value = {}, vertical = false, reference, height, label }: BarChartProps) {
    const domain = domainOf({ zero: true, ...value }, [...data.map((bar) => bar.value), ...(reference ? [reference.value] : [])], { round: false });
    const write = formatter(value, domain);
    const some = data.some((bar) => bar.highlight);
    const bars = data.map((bar) => ({ ...bar, text: write(bar.value), color: some && !bar.highlight ? REST : accent }));

    return (
        <Sized>
            {(width) => {
                const widest = Math.max(...bars.map(({ name, text: written }) => Math.max(textWidth(name), textWidth(written))));
                if (vertical && widest + 10 < width / data.length) {
                    return (
                        <Plot width={width} height={height ?? (width < COMPACT ? 220 : 260)} y={{ domain }} margin={{ left: 0, right: 0, top: 24, bottom: 26 }} label={label}>
                            <Columns bars={bars} reference={reference} />
                        </Plot>
                    );
                }

                const above = width < COMPACT;
                const row = above ? 44 : 32;
                const names = above ? 0 : Math.ceil(Math.max(...bars.map(({ name }) => textWidth(name)))) + 16;
                const room = Math.ceil(Math.max(...bars.map(({ text: written }) => textWidth(written)))) + 12;
                const top = reference ? 22 : 4;
                return (
                    <Plot width={width} height={height ?? top + row * data.length + 4} x={{ domain }} margin={{ left: names, right: room, top, bottom: 4 }} label={label}>
                        <Rows bars={bars} above={above} reference={reference} />
                    </Plot>
                );
            }}
        </Sized>
    );
}

type Written = BarDatum & { text: string; color: string };
type LayoutProps = { bars: Written[]; reference?: BarChartProps["reference"] };

function Rows({ bars, reference, above }: LayoutProps & { above: boolean }) {
    const { left, top, bottom, x } = usePlot();
    const row = (bottom - top) / bars.length;
    const thick = above ? 12 : Math.min(16, row * 0.5);
    const middle = (i: number) => top + row * i + (above ? row - thick / 2 - 6 : row / 2);
    const zero = x(0);

    return (
        <g>
            <Bars from="left" bars={bars.map(({ value, color }, i): Bar => ({ x: Math.min(zero, x(value)), y: middle(i) - thick / 2, width: Math.abs(x(value) - zero), height: thick, color }))} />
            {!above && <line x1={zero + 0.5} x2={zero + 0.5} y1={top} y2={bottom} className={rule.axis} />}
            {reference && <Reference x={reference.value} label="" />}
            {reference && <text x={x(reference.value)} y={12} textAnchor="middle" className={text.note}>{reference.label}</text>}
            {bars.map(({ name, text: written, value, color }, i) => (
                <g key={name}>
                    <text x={above ? left : left - 12} y={above ? middle(i) - thick / 2 - 8 : middle(i)} dy={above ? 0 : "0.32em"} textAnchor={above ? "start" : "end"} className={color === REST ? text.rest : text.note}>{name}</text>
                    <text x={Math.max(zero, x(value)) + 8} y={middle(i)} dy="0.32em" className={color === REST ? text.rest : text.value}>{written}</text>
                </g>
            ))}
        </g>
    );
}

function Columns({ bars, reference }: LayoutProps) {
    const { left, right, bottom, y } = usePlot();
    const slot = (right - left) / bars.length;
    const thick = Math.min(36, slot * 0.5);
    const middle = (i: number) => left + slot * (i + 0.5);
    const zero = y(0);

    return (
        <g>
            <Bars from="bottom" bars={bars.map(({ value, color }, i): Bar => ({ x: middle(i) - thick / 2, y: Math.min(zero, y(value)), width: thick, height: Math.abs(y(value) - zero), color }))} />
            <line x1={left} x2={right} y1={Math.round(zero) + 0.5} y2={Math.round(zero) + 0.5} className={rule.axis} />
            {reference && <Reference y={reference.value} label={reference.label} />}
            {bars.map(({ name, text: written, value, color }, i) => (
                <g key={name} textAnchor="middle">
                    <text x={middle(i)} y={Math.min(zero, y(value)) - 8} className={color === REST ? text.rest : text.value}>{written}</text>
                    <text x={middle(i)} y={bottom + 18} className={color === REST ? text.rest : text.note}>{name}</text>
                </g>
            ))}
        </g>
    );
}
