"use client";

import { useEffect, useRef } from "react";
import styles from "./mountain-art.module.css";

export type Artwork = "black-tusk" | "tantalus" | "planes" | "relief" | "engraving";

type Surface = { columns: number; rows: number; right: Float32Array; up: Float32Array; toward: Float32Array };

/** Distances are in dots, one dot being one pixel of the artwork. */
const RADIUS = 58;
const HEIGHT = 24;
const STRENGTH = 1.5;
/** How long a dot takes to lose most of its light once the cursor moves on, in milliseconds. */
const AFTERGLOW = 260;
const SETTLED = AFTERGLOW * 8;

/** The artwork's five colours, darkest first, as the little-endian numbers canvas pixels use. */
const PALETTE = [0xff19152b, 0xff413a6b, 0xff7e73c4, 0xffada1ff, 0xffeff1ff];

/** The same 8x8 dither order as the artwork, so lit dots land in its pattern. */
const BAYER = Array.from({ length: 64 }, (_, i) => {
    const x = i % 8;
    const y = i >> 3;
    let value = 0;
    for (let bit = 0; bit < 3; bit++) {
        const a = (x >> bit) & 1;
        const b = (y >> bit) & 1;
        value |= ((a ^ b) << (5 - 2 * bit)) | (b << (4 - 2 * bit));
    }
    return (value + 0.5) / 64;
});

/** Reads the three stacked images written by scripts/mountain-art/generate.mjs. */
async function loadSurface(src: string): Promise<Surface> {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("No 2D canvas");
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const columns = canvas.width;
    const rows = canvas.height / 3;
    const size = columns * rows;
    const plane = (index: number, zero: number) => Float32Array.from({ length: size }, (_, k) => (data[(index * size + k) * 4] - zero) / (255 - zero));
    const [right, up, toward] = [plane(0, 127.5), plane(1, 0), plane(2, 0)];
    // Compression leaves faint noise in the sky. Clear it, or stray dots light up around the text.
    for (let k = 0; k < size; k++) if (up[k] + toward[k] < 0.06) right[k] = up[k] = toward[k] = 0;
    return { columns, rows, right, up, toward };
}

/** Turns the cursor into a headlamp: rock near it lights up by the way it faces, then fades. Returns the cleanup. */
function headlamp(canvas: HTMLCanvasElement, artwork: Artwork) {
    const context = canvas.getContext("2d");
    if (!context) return () => {};
    const map = artwork === "black-tusk" || artwork === "tantalus" ? artwork : "study";
    const small = matchMedia("(max-width: 39.99rem)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let surface: Surface | null = null;
    let loading = "";
    let glow = new Float32Array(0);
    let image = context.createImageData(1, 1);
    let cursor: { x: number; y: number } | null = null;
    let lamp: { x: number; y: number } | null = null;
    let moved = 0;
    let last = 0;
    let frame = 0;

    const load = () => {
        const src = `/art/${map}${small.matches ? "-small" : ""}-light.webp`;
        if (src === loading) return;
        loading = src;
        surface = null;
        loadSurface(src).then((next) => {
            if (loading !== src) return;
            surface = next;
            canvas.width = next.columns;
            canvas.height = next.rows;
            glow = new Float32Array(next.columns * next.rows);
            image = context.createImageData(next.columns, next.rows);
            wake();
        }, () => {
            // Without the light map the artwork simply stays still.
        });
    };

    const shine = ({ columns, rows, right, up, toward }: Surface, x: number, y: number) => {
        for (let j = Math.max(0, Math.ceil(y - RADIUS)); j < Math.min(rows, y + RADIUS); j++) {
            for (let i = Math.max(0, Math.ceil(x - RADIUS)); i < Math.min(columns, x + RADIUS); i++) {
                const dx = x - i;
                const dy = j - y;
                const reach = 1 - (dx * dx + dy * dy) / (RADIUS * RADIUS);
                if (reach <= 0) continue;
                const k = j * columns + i;
                const facing = (right[k] * dx + up[k] * dy + toward[k] * HEIGHT) / Math.hypot(dx, dy, HEIGHT);
                const light = Math.min(1, facing * reach * reach * STRENGTH);
                if (light > glow[k]) glow[k] = light;
            }
        }
    };

    const draw = (now: number) => {
        frame = 0;
        if (!surface) return;
        const fade = still.matches ? 0 : Math.exp(-Math.min(100, now - last) / AFTERGLOW);
        last = now;
        for (let k = 0; k < glow.length; k++) glow[k] *= fade;
        if (cursor) {
            const box = canvas.getBoundingClientRect();
            if (box.width) {
                const scale = surface.columns / box.width;
                const x = (cursor.x - box.left) * scale;
                const y = (cursor.y - box.top) * scale;
                // Fill in the path, so a quick sweep leaves a streak and not separate spots.
                const from = lamp && !still.matches ? lamp : { x, y };
                const steps = Math.min(12, Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 12)));
                for (let n = 1; n <= steps; n++) shine(surface, from.x + ((x - from.x) * n) / steps, from.y + ((y - from.y) * n) / steps);
                lamp = { x, y };
            }
        } else {
            lamp = null;
        }
        const pixels = new Uint32Array(image.data.buffer);
        const { columns } = surface;
        for (let k = 0; k < glow.length; k++) {
            const level = glow[k] * PALETTE.length;
            const pick = Math.floor(level) + (level % 1 > BAYER[(((k / columns) | 0) % 8) * 8 + ((k % columns) % 8)] ? 1 : 0);
            pixels[k] = pick ? PALETTE[Math.min(pick, PALETTE.length) - 1] : 0;
        }
        context.putImageData(image, 0, 0);
        if (now - moved < SETTLED) frame = requestAnimationFrame(draw);
    };

    const wake = () => {
        moved = performance.now();
        if (frame || !surface) return;
        last = moved;
        frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
        cursor = { x: event.clientX, y: event.clientY };
        load();
        wake();
    };
    const leave = () => {
        cursor = null;
        wake();
    };
    const lift = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") leave();
    };

    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerdown", move, options);
    window.addEventListener("pointerup", lift, options);
    window.addEventListener("pointercancel", leave, options);
    window.addEventListener("blur", leave, options);
    document.documentElement.addEventListener("pointerleave", leave, options);
    return () => {
        listeners.abort();
        cancelAnimationFrame(frame);
        loading = "";
    };
}

/** Decoration only. Place it last inside .landing: it starts where the content ends and takes up no room. */
export default function MountainArt({ artwork }: { artwork: Artwork }) {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => (canvas.current ? headlamp(canvas.current, artwork) : undefined), [artwork]);

    const backgrounds = {
        "--desktop": `url("/art/${artwork}.png")`,
        "--phone": `url("/art/${artwork}-small.png")`,
    } as React.CSSProperties;

    return (
        <div aria-hidden="true" className={styles.art} data-artwork={artwork} style={backgrounds}>
            <canvas ref={canvas} className={styles.lamp} />
        </div>
    );
}
