"use client";

import { useCallback, useEffect, useEffectEvent, useId, useRef, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { clamp } from "./motion";
import { usePlot } from "./plot";
import { surface } from "./tokens";

type Cursor = { at: number | null; listeners: Set<() => void> };

const cursors = new Map<string, Cursor>();

function cursorOf(id: string) {
    let cursor = cursors.get(id);
    if (!cursor) cursors.set(id, (cursor = { at: null, listeners: new Set() }));
    return cursor;
}

/** Where the reader is pointing, as a value on the x axis. Plots with the same `sync` name share it, anywhere on the page. */
export function useCursor(sync?: string) {
    const own = useId();
    const id = sync ?? own;

    // Has to stay the same function between renders. Subscribing again would drop the cursor and its value.
    const subscribe = useCallback((onChange: () => void) => {
        const { listeners } = cursorOf(id);
        listeners.add(onChange);
        return () => {
            listeners.delete(onChange);
            if (!listeners.size) cursors.delete(id);
        };
    }, [id]);
    const at = useSyncExternalStore(subscribe, () => cursors.get(id)?.at ?? null, () => null);

    const move = (next: number | null) => {
        const cursor = cursorOf(id);
        if (cursor.at === next) return;
        cursor.at = next;
        cursor.listeners.forEach((notify) => notify());
    };

    return [at, move] as const;
}

/** A place the reader can stop at, in pixels. Without `y` only the horizontal distance counts. */
export type Stop = { x: number; y?: number };

/** The stop nearest to a position. */
export function nearest(stops: Stop[], x: number, y = 0) {
    let best = -1;
    let least = Infinity;
    stops.forEach((stop, i) => {
        const distance = (stop.x - x) ** 2 + (stop.y === undefined ? 0 : (stop.y - y) ** 2);
        if (distance < least) [least, best] = [distance, i];
    });
    return best;
}

type InspectProps = {
    stops: Stop[];
    /** The stop being inspected. */
    active: number | null;
    onPick: (index: number | null) => void;
    /** What a stop says, for screen readers. */
    describe: (index: number) => string;
    label: string;
};

/** Covers the plot and finds the nearest stop to a mouse, finger or the arrow keys. Place it last. */
export function Inspect({ stops, active, onPick, describe, label }: InspectProps) {
    const { left, right, top, bottom } = usePlot();
    const area = useRef<SVGRectElement>(null);
    const began = useRef({ x: 0, y: 0 });
    const open = active !== null;
    const clear = useEffectEvent(() => onPick(null));

    // A tap keeps the readout open. Tapping anywhere else closes it.
    useEffect(() => {
        if (!open) return;
        const close = (event: globalThis.PointerEvent) => {
            if (event.target !== area.current) clear();
        };
        document.addEventListener("pointerdown", close);
        return () => document.removeEventListener("pointerdown", close);
    }, [open]);

    if (!stops.length) return null;

    const point = (event: PointerEvent<SVGRectElement>) => {
        const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
        onPick(nearest(stops, event.clientX - box.left, event.clientY - box.top));
    };

    const press = (event: PointerEvent<SVGRectElement>) => {
        began.current = { x: event.clientX, y: event.clientY };
        point(event);
    };

    // A finger that went mostly up or down was scrolling past.
    const release = (event: PointerEvent) => {
        const [across, along] = [Math.abs(event.clientX - began.current.x), Math.abs(event.clientY - began.current.y)];
        if (event.pointerType !== "mouse" && along > 24 && along > across) onPick(null);
    };

    const step = (event: KeyboardEvent) => {
        const last = stops.length - 1;
        const jump = event.shiftKey ? 10 : 1;
        const next = { ArrowRight: (active ?? -1) + jump, ArrowUp: (active ?? -1) + jump, ArrowLeft: (active ?? last + 1) - jump, ArrowDown: (active ?? last + 1) - jump, Home: 0, End: last }[event.key];
        if (event.key === "Escape") onPick(null);
        if (next === undefined) return;
        event.preventDefault();
        onPick(clamp(next, 0, last));
    };

    return (
        <rect
            ref={area}
            x={left - 6}
            y={top - 6}
            width={Math.max(0, right - left + 12)}
            height={Math.max(0, bottom - top + 12)}
            fill="transparent"
            tabIndex={0}
            role="slider"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={stops.length - 1}
            aria-valuenow={active ?? 0}
            aria-valuetext={active === null ? "nothing selected" : describe(active)}
            onPointerMove={point}
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={(event) => { if (event.pointerType === "mouse") onPick(null); }}
            onPointerCancel={() => onPick(null)}
            onKeyDown={step}
            onBlur={() => onPick(null)}
            className="outline-none focus-visible:stroke-pink-300 focus-visible:stroke-2"
        />
    );
}

/** The hairline under the cursor, with a dot on each line it crosses. */
export function Crosshair({ x, dots = [] }: { x: number; dots?: { y: number; color: string }[] }) {
    const { top, bottom } = usePlot();
    const at = Math.round(x) + 0.5;
    return (
        <g className="pointer-events-none">
            <line x1={at} x2={at} y1={top} y2={bottom} className="stroke-zinc-500" />
            {dots.filter((dot) => Number.isFinite(dot.y)).map((dot, i) => <circle key={i} cx={x} cy={dot.y} r={4} fill={dot.color} stroke={surface} strokeWidth={4} className="[paint-order:stroke]" />)}
        </g>
    );
}

export type Reading = { name?: string; value: string; color?: string };

/** What is under the cursor. Sits beside the spot, on whichever side has room. */
export function Tooltip({ x, y, title, rows }: { x: number; y?: number; title?: string; rows: Reading[] }) {
    const { overlay, width, top } = usePlot();
    if (!overlay) return null;
    const flip = x > width / 2;
    return createPortal(
        <div className="absolute w-max max-w-[calc(50%+5rem)] bg-zinc-900 px-2.5 py-1.5 text-xs leading-relaxed text-zinc-400 tabular-nums" style={{ top: Math.max(0, y === undefined ? top : y - 14), ...(flip ? { right: width - x + 14 } : { left: x + 14 }) }}>
            {title && <p>{title}</p>}
            <dl className="grid grid-cols-[auto_auto] gap-x-3">
                {rows.map(({ name, value, color }, i) => (
                    <div key={i} className="col-span-2 grid grid-cols-subgrid">
                        <dt className="flex items-center gap-1.5">{color && <span className="h-0.5 w-2.5 shrink-0" style={{ background: color }} />}{name}</dt>
                        <dd className="text-right text-white">{value}</dd>
                    </div>
                ))}
            </dl>
        </div>,
        overlay,
    );
}
