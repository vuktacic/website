"use client";

import { createTimer, type Timer } from "animejs/timer";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { time } from "./tokens";

const REDUCED = "(prefers-reduced-motion: reduce)";

function watchReduced(onChange: () => void) {
    const query = window.matchMedia(REDUCED);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

/** True when the reader asked for less motion. */
export const useStill = () => useSyncExternalStore(watchReduced, () => window.matchMedia(REDUCED).matches, () => true);

const easeOut = (u: number) => 1 - (1 - u) ** 2;
const easeInOut = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);
export const clamp = (value: number, from = 0, to = 1) => Math.min(to, Math.max(from, value));

type Motion = {
    /** Turns true once the plot is on screen. Marks wait at their starting shape until then. */
    entered: boolean;
    still: boolean;
    /** The plot's size. Marks move to a new size at once, since a resize isn't a change in the data. */
    basis: string;
    /** How long a change takes. 0 follows the data directly, for playback. */
    change: number;
};

export const MotionContext = createContext<Motion>({ entered: true, still: true, basis: "", change: 0 });

type Morph<E> = {
    /** Shape before the plot is on screen, value by value. */
    start: number[];
    /** Writes the shape to the element. Nothing else may set the same attributes. */
    apply: (element: E, values: number[]) => void;
    /** Entrance delay of each value, 0 to 1. Usually how far across the plot it is. */
    lag?: (index: number) => number;
    /** Stretches the old shape to the new one's length when they differ. By default extra values begin at `start`. */
    fit?: (from: number[], to: number[]) => number[];
};

const same = (a: number[], b: number[]) => a.length === b.length && a.every((value, i) => Object.is(value, b[i]));

/**
 * Moves a mark between shapes. A shape is a flat list of numbers, in pixels. The first time it goes from `start`,
 * and after that from wherever it is now. It writes to the element directly, so a moving chart never re-renders.
 */
export function useMorph<E extends Element>(values: number[], { start, apply, lag, fit }: Morph<E>) {
    const element = useRef<E>(null);
    const { entered, still, basis, change } = useContext(MotionContext);
    const memory = useRef<{ shown: number[]; target: number[] | null; basis: string; timer: Timer | null }>({ shown: [], target: null, basis: "", timer: null });

    // Runs after every render, because the shape is a new array each time. Unchanged shapes leave early.
    useLayoutEffect(() => {
        const node = element.current;
        const state = memory.current;
        if (!node) return;

        const paint = (shape: number[]) => {
            state.shown = shape;
            apply(node, shape);
        };

        if (!entered) {
            paint(start);
            return;
        }

        const first = state.target === null;
        const resized = state.basis !== basis;
        if (!first && !resized && same(state.target!, values)) {
            if (!state.timer) paint(values);
            return;
        }

        state.timer?.cancel();
        state.timer = null;
        state.target = values;
        state.basis = basis;

        if (still || (!first && (resized || !change))) {
            paint(values);
            return;
        }

        let from = first ? start : state.shown;
        if (from.length !== values.length) from = fit ? fit(from, values) : values.map((_, i) => from[i] ?? start[i]);
        const length = first ? time.enter : change;
        const spread = first && lag ? time.stagger : 0;
        const ease = first ? easeOut : easeInOut;
        paint(from);

        state.timer = createTimer({
            duration: length + spread,
            onUpdate: ({ currentTime }) => paint(values.map((to, i) => {
                const u = ease(clamp((currentTime - (spread ? lag!(i) * spread : 0)) / length));
                return u === 1 ? to : from[i] + (to - from[i]) * u;
            })),
            onComplete: () => {
                state.timer = null;
                paint(values);
            },
        });
    });

    useEffect(() => {
        const state = memory.current;
        return () => {
            state.timer?.cancel();
            state.timer = null;
            state.target = null;
        };
    }, []);

    return element;
}

/** A clock from 0 to 1 for playback controls. Give the plot `change={0}` so marks follow it exactly. */
export function usePlayback(duration: number) {
    const [at, setAt] = useState(1);
    const [playing, setPlaying] = useState(false);
    const timer = useRef<Timer | null>(null);

    const stop = () => {
        timer.current?.cancel();
        timer.current = null;
        setPlaying(false);
    };

    const play = () => {
        stop();
        const from = at >= 1 ? 0 : at;
        setPlaying(true);
        timer.current = createTimer({
            duration: duration * (1 - from),
            onUpdate: ({ progress }) => setAt(from + (1 - from) * progress),
            onComplete: () => {
                setAt(1);
                setPlaying(false);
            },
        });
    };

    const seek = (next: number) => {
        stop();
        setAt(clamp(next));
    };

    useEffect(() => () => { timer.current?.cancel(); }, []);

    return { at, playing, toggle: playing ? stop : play, seek };
}
