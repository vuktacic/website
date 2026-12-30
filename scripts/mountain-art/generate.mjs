// Rebuilds public/art from the height map and local photo in source. Run: node scripts/mountain-art/generate.mjs [name ...]
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { crop, edit, original } from "./black-tusk.mjs";
import { illuminate } from "./illuminate.mjs";
import { clamp, render, smooth, terrain } from "./render.mjs";
import { edges, mountain, output, photos, pitch, views } from "./views.mjs";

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
function tones(scene, valley, columns, rows) {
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
                    const high = smooth(valley[0], valley[1], scene.elevation[k]);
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

/** How far each dot faces right, up and towards the viewer, scaled by how bright its surface is. */
function surface(scene, columns, rows) {
    const facing = new Float32Array(columns * rows * 3);
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
            for (let s = 0; s < SAMPLES * SAMPLES; s++) {
                const k = (y * SAMPLES + ((s / SAMPLES) | 0)) * scene.columns + x * SAMPLES + (s % SAMPLES);
                if (scene.depth[k] === Infinity) continue;
                const bright = (0.45 + 0.55 * scene.snow[k]) * (0.5 + scene.relief[k]);
                for (let c = 0; c < 3; c++) facing[(y * columns + x) * 3 + c] += (scene.normal[k * 3 + c] * bright) / (SAMPLES * SAMPLES);
            }
        }
    }
    return facing;
}

/** Packs that for the page, as three grey images stacked top to bottom. In the first one, middle grey is zero. */
function lightMap(facing, columns, rows, fade = edges) {
    const pixels = Buffer.alloc(columns * rows * 3);
    for (let k = 0; k < columns * rows; k++) {
        const edge = fade((k % columns) / columns, Math.floor(k / columns) / rows);
        pixels[k] = Math.round(127.5 + 127.5 * Math.max(-1, Math.min(1, facing[k * 3] * edge)));
        pixels[k + columns * rows] = Math.round(255 * clamp(facing[k * 3 + 1] * edge));
        pixels[k + columns * rows * 2] = Math.round(255 * clamp(facing[k * 3 + 2] * edge));
    }
    return sharp(pixels, { raw: { width: columns, height: rows * 3, channels: 1 } });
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

async function heights({ file, step, scale }) {
    const { data, info } = await sharp(here(file)).toColourspace("grey16").raw({ depth: "ushort" }).toBuffer({ resolveWithObject: true });
    return { data: Float32Array.from(new Uint16Array(data.buffer, data.byteOffset, info.width * info.height), (v) => v * scale), width: info.width, height: info.height, step };
}

const perDot = SAMPLES / pitch;
const photo = here("./source/black-tusk.png");
let ground;
let edited;
let lighting;
let control;

/** Draws one view as a tone and a facing per dot: Tantalus from its height map, Black Tusk from the edited photo. */
async function draw(name, columns, rows) {
    if (name in photos) {
        edited ??= await edit(photo);
        const { zoom, summit, study } = photos[name];
        if (study) lighting ??= await illuminate(edited);
        else control ??= await original(edited);
        const source = { ...edited, tone: study ? lighting[study] : control };
        return crop(source, { rim: !study, columns, rows, zoom, summit: summit.map((length) => length / pitch) });
    }
    const { focal, summit } = views[name];
    ground ??= terrain(await heights(mountain), mountain.edits);
    const scene = render(ground, mountain, {
        columns: columns * SAMPLES,
        rows: rows * SAMPLES,
        focal: focal * perDot,
        summitX: summit[0] * perDot,
        summitY: summit[1] * perDot,
    });
    return { tone: tones(scene, mountain.valley, columns, rows), facing: surface(scene, columns, rows) };
}

// Frame the desktop artwork for social previews. Each dot fills four pixels so
// the summit stays in view even when a client crops the card to a square.
async function drawShare() {
    const background = "#09090b";
    const file = await sharp(here(`${output}/black-tusk.png`))
        .extract({ left: photos["black-tusk"].size[0] / pitch - 300, top: 0, width: 300, height: 136 })
        .resize({ width: 1200, kernel: "nearest" })
        .extend({ top: 86, background })
        .flatten({ background })
        .png({ compressionLevel: 9, palette: true })
        .toFile(here(`${output}/share.png`));
    console.log(`share: ${file.width}x${file.height}, ${(file.size / 1024).toFixed(1)} KB`);
}

const all = { ...views, ...photos };
const defaults = [...Object.keys(existsSync(photo) ? all : views), "share"];
const maps = new Map();
for (const name of process.argv.length > 2 ? process.argv.slice(2) : defaults) {
    if (name === "share") {
        await drawShare();
        continue;
    }
    const { size, fade, map = name } = all[name];
    const [columns, rows] = size.map((length) => length / pitch);
    const { tone, facing } = await draw(name, columns, rows);
    for (let k = 0; k < tone.length; k++) tone[k] = clamp(tone[k] * fade((k % columns) / columns, Math.floor(k / columns) / rows));
    const art = await squares(tone, columns, rows).png({ compressionLevel: 9 }).toFile(here(`${output}/${name}.png`));
    // The studies share the same geometry and crop, so all three reuse one hover map per size.
    if (!maps.has(map)) {
        const light = await lightMap(facing, columns, rows, all[name].lightFade).webp({ quality: 75, effort: 6 }).toFile(here(`${output}/${map}-light.webp`));
        maps.set(map, light.size);
    }
    console.log(`${name}: ${columns}x${rows}, ${(art.size / 1024).toFixed(1)} KB, light ${(maps.get(map) / 1024).toFixed(1)} KB`);
}
