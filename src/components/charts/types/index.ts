import { lazy, type ComponentType } from "react";
import type { BarChartProps } from "./bar";
import type { CompareChartProps } from "./compare";
import type { HistogramChartProps } from "./histogram";
import type { LineChartProps } from "./line";
import type { ScatterChartProps } from "./scatter";
import type { StackedChartProps } from "./stacked";
import type { TrajectoryChartProps } from "./trajectory";

export type ChartTypes = {
    line: LineChartProps;
    scatter: ScatterChartProps;
    bar: BarChartProps;
    stacked: StackedChartProps;
    histogram: HistogramChartProps;
    trajectory: TrajectoryChartProps;
    compare: CompareChartProps;
};

/** Chart types by name. Each is its own download, fetched when a figure that uses it comes near. */
export const types: { [T in keyof ChartTypes]: ComponentType<ChartTypes[T]> } = {
    line: lazy(() => import("./line")),
    scatter: lazy(() => import("./scatter")),
    bar: lazy(() => import("./bar")),
    stacked: lazy(() => import("./stacked")),
    histogram: lazy(() => import("./histogram")),
    trajectory: lazy(() => import("./trajectory")),
    compare: lazy(() => import("./compare")),
};

const pairs = (value: unknown) => Array.isArray(value) && value.length > 0 && value.every((pair) => Array.isArray(pair) && pair.length === 2 && typeof pair[0] === "number");
const isNumber = (value: unknown) => typeof value === "number" && Number.isFinite(value);
const isNumbers = (value: unknown) => Array.isArray(value) && value.length > 0 && value.every(isNumber);

type Row = Record<string, unknown>;

const needs: Record<keyof ChartTypes, [says: string, test: (row: Row) => boolean]> = {
    line: ["{ name, points: [[x, y], ...] }", (row) => pairs(row.points)],
    scatter: ["{ name, points: [[x, y], ...] }", (row) => pairs(row.points)],
    trajectory: ["{ name, points: [[x, y], ...] }", (row) => pairs(row.points)],
    bar: ["{ name, value }", (row) => isNumber(row.value)],
    stacked: ["{ name, values: [...] }", (row) => isNumbers(row.values)],
    histogram: ["{ name, values: [...] }", (row) => isNumbers(row.values)],
    compare: ["{ name, before, after }", (row) => isNumber(row.before) && isNumber(row.after)],
};

/** MDX isn't type-checked, so bad data has to stop the build here and not show up as an empty chart. */
export function checkData(type: string, data: unknown) {
    const need = needs[type as keyof ChartTypes];
    if (!need) throw new Error(`No chart type "${type}". There are: ${Object.keys(needs).join(", ")}.`);
    const [says, test] = need;
    const wrong = !Array.isArray(data) || !data.length ? 0 : data.findIndex((row: Row) => typeof row?.name !== "string" || !test(row));
    if (wrong >= 0) throw new Error(`A ${type} chart's data is a list of ${says}. Entry ${wrong + 1} isn't.`);
}

