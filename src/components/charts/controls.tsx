"use client";

import type { CSSProperties, ReactNode } from "react";
import styles from "./controls.module.css";

const button = "cursor-pointer py-1.5 transition-colors duration-300 hover:text-[#ffa1ad] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-300";

/** One row for whatever a figure lets the reader change. */
export function Controls({ children }: { children: ReactNode }) {
    return <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-zinc-400">{children}</div>;
}

export type Key = { name: string; color: string; shape?: "line" | "square" | "dot" };

function Swatch({ color, shape = "line" }: Omit<Key, "name">) {
    const shapes = { line: "h-0.5 w-3.5", square: "size-2.5", dot: "size-2 rounded-full" };
    return <span aria-hidden="true" className={`shrink-0 ${shapes[shape]}`} style={{ background: color }} />;
}

/** Names the colours. With `onToggle` each name shows or hides its series. */
export function Legend({ keys, hidden, onToggle }: { keys: Key[]; hidden?: string[]; onToggle?: (name: string) => void }) {
    return (
        <ul className="mb-3 flex flex-wrap gap-x-5 text-xs text-zinc-300">
            {keys.map(({ name, ...key }) => (
                <li key={name}>
                    {onToggle
                        ? <button type="button" aria-pressed={!hidden?.includes(name)} onClick={() => onToggle(name)} className={`flex items-center gap-2 aria-[pressed=false]:text-zinc-500 aria-[pressed=false]:line-through aria-[pressed=false]:*:opacity-30 ${button}`}><Swatch {...key} />{name}</button>
                        : <span className="flex items-center gap-2 py-1.5"><Swatch {...key} />{name}</span>}
                </li>
            ))}
        </ul>
    );
}

/** Picks one of a few states. */
export function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (next: T) => void }) {
    return (
        <div role="group" aria-label={label} className="flex flex-wrap gap-x-4">
            {options.map((option) => (
                <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)} className={`text-zinc-500 underline decoration-transparent decoration-1 underline-offset-4 aria-pressed:text-white aria-pressed:decoration-[#ffa1ad] ${button}`}>{option}</button>
            ))}
        </div>
    );
}

type SliderProps = { label: string; min: number; max: number; step?: number; value: number; onChange: (next: number) => void; /** How the value is written, like "12 Hz". */ format?: (value: number) => string };

export function Slider({ label, min, max, step = 1, value, onChange, format = String }: SliderProps) {
    return (
        <label className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4">
            <span>{label}</span>
            <input
                type="range"
                data-lenis-prevent-touch
                min={min}
                max={max}
                step={step}
                value={value}
                aria-valuetext={format(value)}
                onChange={(event) => onChange(event.target.valueAsNumber)}
                className={styles.range}
                style={{ "--at": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
            />
            {/* As wide as the longest value, so the track doesn't change length while it's dragged. */}
            <output className="grid text-right text-white tabular-nums"><span className="[grid-area:1/1]">{format(value)}</span><span aria-hidden="true" className="invisible [grid-area:1/1]">{format(max)}</span></output>
        </label>
    );
}

/** Play and pause for `usePlayback`, with a scrubber. */
export function Playback({ at, playing, toggle, seek, format }: { at: number; playing: boolean; toggle: () => void; seek: (next: number) => void; format: (at: number) => string }) {
    return (
        <div className="grid w-full grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-x-2">
            <button type="button" onClick={toggle} className={`text-left text-white ${button}`}>{playing ? "pause" : "play"}</button>
            <Slider label="" min={0} max={1000} value={Math.round(at * 1000)} onChange={(value) => seek(value / 1000)} format={(value) => format(value / 1000)} />
        </div>
    );
}
