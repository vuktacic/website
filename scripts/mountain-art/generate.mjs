// Rebuilds public/art from source/tantalus.png. Run: node scripts/mountain-art/generate.mjs [name ...]
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { place, plate } from "./photo.mjs";
import { clamp, render, smooth, terrain } from "./render.mjs";
import { edits, output, source, view, views } from "./views.mjs";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const SAMPLES = 4;

/** 8x8 Bayer order, as thresholds between 0 and 1. */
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

const PALETTE = ["#2b1519", "#6b3a41", "#c4737e", "#ffa1ad", "#fff1ef"].map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));

/** Averages the samples in each cell, then turns light and snow into one tone between 0 and 1. */
function tones(scene, columns, rows) {
    const tone = new Float32Array(columns * rows);
    const crest = new Float32Array(columns * rows);

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
            let sum = 0;
            let peak = 0;
            let edge = 0;
            let count = 0;
            for (let sy = 0; sy < SAMPLES; sy++) {
                for (let sx = 0; sx < SAMPLES; sx++) {
                    const k = (y * SAMPLES + sy) * scene.columns + x * SAMPLES + sx;
                    if (scene.depth[k] === Infinity) continue;
                    count++;
                    const high = smooth(view.valley[0], view.valley[1], scene.elevation[k]);
                    const sun = smooth(0, 0.85, scene.light[k]);
                    const value = high * (sun * (0.32 + 0.64 * scene.snow[k]) + 0.012 + 0.05 * scene.snow[k] * scene.relief[k]);
                    sum += value;
                    peak = Math.max(peak, value);
                    // A step in distance to the sample above is a ridge line.
                    const above = k - scene.columns * 3;
                    const gap = above < 0 ? 0 : scene.depth[above] - scene.depth[k];
                    if (gap > 120) edge = Math.max(edge, sun * high);
                }
            }
            if (!count) continue;
            const k = y * columns + x;
            tone[k] = (sum * 0.75) / count + peak * 0.25 * (count / (SAMPLES * SAMPLES));
            crest[k] = edge;
        }
    }

    for (let k = 0; k < tone.length; k++) tone[k] += crest[k] * 0.5;
    return tone;
}

/** A few flecks blown off the ridge into the sky, thinning out with height. */
function spindrift(tone, columns, rows, { amount, reach, from }) {
    for (let x = Math.round(columns * from); x < columns; x++) {
        let ridge = 0;
        while (ridge < rows && tone[ridge * columns + x] < 0.02) ridge++;
        if (ridge === rows) continue;
        for (let y = Math.max(0, Math.round(ridge - reach * 2.5)); y < ridge; y++) {
            const noise = Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1;
            if (noise < amount * Math.exp((y - ridge) / reach)) tone[y * columns + x] = 0.4 + 0.35 * ((noise * 9973) % 1);
        }
    }
}

/** Round dots that grow and brighten with the tone. */
function dots(tone, columns, rows, pitch) {
    const scale = 3;
    const cell = pitch * scale;
    const pixels = Buffer.alloc(columns * rows * cell * cell * 4);
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
            const value = tone[y * columns + x];
            if (value < 0.09 * BAYER[(y % 8) * 8 + (x % 8)] + 0.004) continue;
            const radius = cell * (0.13 + 0.31 * Math.sqrt(value));
            const level = Math.min(PALETTE.length - 1.001, 0.6 + value * (PALETTE.length - 1));
            const colour = PALETTE[level | 0].map((from, i) => Math.round(from + (PALETTE[(level | 0) + 1][i] - from) * (level % 1)));
            for (let py = 0; py < cell; py++) {
                for (let px = 0; px < cell; px++) {
                    const alpha = clamp(radius - Math.hypot(px + 0.5 - cell / 2, py + 0.5 - cell / 2) + 0.5);
                    if (alpha) pixels.set([...colour, Math.round(alpha * 255)], ((y * cell + py) * columns * cell + x * cell + px) * 4);
                }
            }
        }
    }
    return sharp(pixels, { raw: { width: columns * cell, height: rows * cell, channels: 4 } });
}

/** One square per cell, so the page scales it up with no blur. */
function squares(tone, columns, rows) {
    const pixels = Buffer.alloc(columns * rows * 4);
    for (let k = 0; k < tone.length; k++) {
        const x = k % columns;
        const y = (k / columns) | 0;
        const level = tone[k] * PALETTE.length;
        const pick = Math.floor(level) + (level % 1 > BAYER[(y % 8) * 8 + (x % 8)] ? 1 : 0);
        if (pick < 1) continue;
        pixels.set([...PALETTE[Math.min(pick, PALETTE.length) - 1], 255], k * 4);
    }
    return sharp(pixels, { raw: { width: columns, height: rows, channels: 4 } });
}

const { data, info } = await sharp(here(source.file)).toColourspace("grey16").raw({ depth: "ushort" }).toBuffer({ resolveWithObject: true });
const metres = Float32Array.from(new Uint16Array(data.buffer, data.byteOffset, info.width * info.height), (v) => v * source.scale);
const at = terrain({ data: metres, width: info.width, height: info.height, step: source.step }, edits);

const fromTerrain = ({ pitch, focal, summit, lift = view.lift }, columns, rows) => {
    const perDot = SAMPLES / pitch;
    const scene = render(at, { ...view, lift }, {
        columns: columns * SAMPLES,
        rows: rows * SAMPLES,
        focal: focal * perDot,
        summitX: summit[0] * perDot,
        summitY: summit[1] * perDot,
    });
    return tones(scene, columns, rows);
};

const fromPhoto = async (settings, columns, rows) => place(await plate(settings.photo, here), { ...settings, columns, rows });

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(views);
for (const name of names) {
    const { size, pitch, fade, drift, dots: round } = views[name];
    const [columns, rows] = size.map((length) => length / pitch);
    const tone = views[name].photo ? await fromPhoto(views[name], columns, rows) : fromTerrain(views[name], columns, rows);
    for (let k = 0; k < tone.length; k++) tone[k] = clamp(tone[k] * fade((k % columns) / columns, Math.floor(k / columns) / rows));
    const file = here(`${output}/${name}.png`);
    if (drift) spindrift(tone, columns, rows, drift);
    const result = await (round ? dots(tone, columns, rows, pitch) : squares(tone, columns, rows)).png({ compressionLevel: 9 }).toFile(file);
    console.log(`${name}: ${columns}x${rows}, ${(result.size / 1024).toFixed(1)} KB`);
}
