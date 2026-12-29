/**
 * Everything the charts share about how they look and move. Greys, type and pink come from the site.
 * On text and rules use the Tailwind classes here, and on marks the plain colours.
 */
export const surface = "#09090b";
export const accent = "#ffa1ad";

/** For what the subject is measured against. */
export const quiet = "#71717b";

/** Colours for named series, always taken in this order. The order keeps neighbours apart for colour-blind readers. */
export const palette = [accent, "#4a9fd8", "#c08a2b", "#8f7fe0"];

export const text = {
    /** Tick values, axis names and anything else that only organises. */
    tick: "fill-zinc-400 text-xs tabular-nums",
    /** Names and notes written on the plot. The halo keeps them readable over lines. */
    note: "fill-zinc-300 text-xs [paint-order:stroke] stroke-zinc-950 stroke-[4px] [stroke-linejoin:round]",
    /** The same, for whatever isn't the subject. */
    rest: "fill-zinc-400 text-xs tabular-nums [paint-order:stroke] stroke-zinc-950 stroke-[4px] [stroke-linejoin:round]",
    /** Values written on marks. */
    value: "fill-white text-xs tabular-nums [paint-order:stroke] stroke-zinc-950 stroke-[4px] [stroke-linejoin:round]",
    /** On top of a coloured bar. */
    onMark: "fill-zinc-950 text-xs font-medium tabular-nums",
};

export const rule = { grid: "stroke-zinc-800/80", axis: "stroke-zinc-600", reference: "stroke-zinc-400" };

/** Milliseconds. The same as the site's fades and hovers. */
export const time = { enter: 1000, stagger: 300, change: 500 };

/** Below this width names move from the line ends to a legend, and row names go above their bars. */
export const COMPACT = 480;

type Coloured = { color?: string; quiet?: boolean };

/** Colour follows a series' place in the full list, so hiding one never repaints the others. */
export function colorsOf(series: Coloured[]) {
    let next = 0;
    return series.map(({ color, quiet: context }) => color ?? (context ? quiet : palette[next++ % palette.length]));
}
