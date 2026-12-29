# Charts

SVG charts for writeups. React draws them, D3 does the scales and shapes, Anime.js runs the clock.

Every chart type is on one page with made-up data. Run `npm run dev` and open `/charts`. The page is
`src/app/charts/page.dev.tsx` and its content is `src/content/writeups/_charts.mdx`, which is the best place to copy from.
It isn't part of a normal build. `INTERNAL_PAGES=1 npm run build` includes it.

## In a writeup

`<Chart>` works in any writeup without importing it. Give it a `type` and `data`:

```mdx
<Chart
    type="line"
    caption="Battery voltage under load."
    data={[{ name: "voltage", points: [[0, 12.6], [10, 12.1], [20, 11.9]] }]}
    x={{ label: "time", unit: "min" }}
    y={{ label: "voltage", unit: "V" }}
/>
```

Bigger datasets go in `src/content/data/` as JSON:

```mdx
import run from "../data/run.json";

<Chart type="line" caption="A test run." data={run} />
```

Data in the wrong shape stops the build with a message that says what was expected.

### Types

| `type` | each entry of `data` | also takes |
| --- | --- | --- |
| `line` | `{ name, points: [[x, y], ...] }`, `y` can be `null` for a gap | `area`, `curve`, `points`, `toggles`, `sync`, `notes` |
| `scatter` | `{ name, points: [[x, y], ...] }` | `radius`, `notes` |
| `trajectory` | `{ name, points: [[x, y], ...] }` | `ends={["start", "goal"]}`, `notes` |
| `bar` | `{ name, value }` | `vertical`, `reference={{ value, label }}` |
| `stacked` | `{ name, values: [...] }`, with the names of the parts in `parts` | `share` |
| `histogram` | `{ name, values: [...] }`, raw readings | `bins`, `share`, `notes` |
| `compare` | `{ name, before, after }`, with `names={["before", "after"]}` | |

- `quiet: true` on a line, path or group turns it grey, for what the others are compared against. `dash: true` dashes a line or path.
- `highlight: true` on a bar makes it the one in colour.
- `color` overrides a series colour. Without it they come from the palette in order.
- `vertical` bars turn back into rows when the names don't fit side by side.
- `curve` is `"linear"` (the default), `"smooth"`, `"step"` or `"path"`.

### On every chart

| | |
| --- | --- |
| `caption` | required, shown underneath |
| `alt` | what the figure shows, for screen readers, when the caption doesn't say |
| `height` | plot height in pixels. `stacked` and `compare` work out their own from the number of rows |
| `wide` | reaches into the empty right side on wide screens |

### Axes

`x`, `y` and, for `bar`, `stacked` and `compare`, `value` take the same options, all optional:

| | |
| --- | --- |
| `label`, `unit` | written once beside the axis. The unit also follows every value that gets written out |
| `format` | a [d3-format](https://d3js.org/d3-format) pattern like `".1%"`. Without one there are as many decimals as the range needs |
| `domain` | a fixed range, `[0, 1]` |
| `zero` | makes the range include 0 |
| `log` | logarithmic |
| `ticks` | exact tick positions |

### Notes

`notes` is a list, and what it draws depends on what each entry has:

```mdx
notes={[
    { y: 10.5, label: "cutoff" },
    { x: [25, 40], label: "full power" },
    { x: 20, y: 11.87, label: "load applied" },
    { from: [0, 0], to: [8, 8], label: "perfect" },
]}
```

One number is a dashed line, a pair is a shaded region, `x` with `y` names a point, and `from` with `to` is a line between two places.
`side: "left"` moves a horizontal line's label to the other end.

### Switching datasets

Use `states` in place of `data`. The reader picks one and the marks move to it. Fix the `domain` if the states have different ranges and should be compared.

```mdx
<Chart type="line" caption="..." states={[{ name: "before", data: [...] }, { name: "after", data: [...] }]} />
```

## A custom figure

For anything the types don't cover. Make a component in `figures/`, add it to `figures/index.ts`, and place it by name:

```mdx
<Chart name="gps-reconstruction" caption="..." height={460} />
```

`height` here is only the space held open until it loads, so match it to the finished figure or the page jumps.

```tsx
"use client";

import { Line, type Spot } from "../marks";
import { Callout } from "../notes";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../plot";

const path: Spot[] = [[0, 0], [1, 2], [2, 3]];

export default function MyFigure() {
    return (
        <Sized>
            {(width) => (
                <Plot width={width} height={300} x={{ label: "time", unit: "s", domain: [0, 2] }} y={{ label: "height", unit: "m", domain: [0, 4] }}>
                    <Marks />
                </Plot>
            )}
        </Sized>
    );
}

function Marks() {
    const { x, y } = usePlot();
    return (
        <>
            <AxisY />
            <AxisX />
            <Line points={path.map(([a, b]): Spot => [x(a), y(b)])} />
            <Callout x={2} y={3} label="top" />
        </>
    );
}
```

A chart type can also be used inside a figure. `figures/examples/motion.tsx` is two `LineChart`s that share a cursor.

### Pieces

| file | has |
| --- | --- |
| `plot.tsx` | `Sized` measures the width, `Plot` sets up scales and margins, `AxisX`, `AxisY`, and `usePlot` for the scales and edges. `<Plot equal>` keeps both axes to the same scale |
| `marks.tsx` | `Line`, `Area`, `Points`, `Bars`. They take pixels, so convert with `x()` and `y()` first |
| `notes.tsx` | `Reference`, `Region`, `Callout`, `Notes`, `EndLabels` |
| `inspect.tsx` | `Inspect` for mouse, touch and arrow keys, `Crosshair`, `Tooltip`, and `useCursor(name)`, which plots with the same name share |
| `controls.tsx` | `Controls`, `Legend`, `Choice`, `Slider`, `Playback` |
| `motion.ts` | `useMorph` moves a mark between shapes, `usePlayback` is a clock from 0 to 1, `useStill` is true when the reader wants less motion |
| `scale.ts` | domains, ticks and number formatting |
| `tokens.ts` | colours, text styles and timing |

Marks move on their own: they play in when the plot is on screen, and glide when their points change. Pass `change={0}` to `Plot` when
something else sets the pace, like playback or a slider that should follow the finger. Text and axes never move.

## A new chart type

Add a component in `types/`, then list it in `types/index.ts` in all three places: `ChartTypes`, `types` and `needs`.

## Looks

- The subject is pink and everything it's compared against is grey. Use the other colours only when several things matter equally.
- Colours are in `tokens.ts`, in an order that stays apart for colour-blind readers. Scatter plots stop at three.
- Name things on the plot when they fit, and in a legend when they don't.
- Units go in the axis name, not on every tick.

The example data comes from `node scripts/chart-examples.mjs`, which writes the same numbers every time.
