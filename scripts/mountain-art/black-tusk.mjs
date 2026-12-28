// Builds a detailed Black Tusk from the 16 m elevation model. The model has the real towers and cliffs but
// is too coarse for close-up dots, so this adds gullies, upright rock columns and the slanted summit slab.
import sharp from "sharp";
import { clamp, smooth } from "./render.mjs";

const STEP = 4;
const COARSE = 16;

const hash = (i, j) => {
    let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x, y) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const u = smooth(0, 1, x - i);
    const v = smooth(0, 1, y - j);
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v - 0.5;
};
const layers = (x, y, count) => {
    let sum = 0;
    for (let k = 0, size = 1; k < count; k++, size /= 2) {
        sum += size * noise(x, y);
        x = x * 2.03 + 17;
        y = y * 2.03 + 31;
    }
    return sum;
};

/** Smooth interpolation through four neighbours. */
const cubic = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

/** Rain that carries rock downhill, which is what cuts gullies. Cliffs are left mostly alone. */
function erode(ground, size, steep, drops) {
    let seed = 11;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let n = 0; n < drops; n++) {
        let x = 20 + random() * (size - 40);
        let y = 20 + random() * (size - 40);
        let dx = 0;
        let dy = 0;
        let speed = 1;
        let water = 1;
        let load = 0;
        for (let t = 0; t < 90; t++) {
            const [i, j] = [x | 0, y | 0];
            const [u, v] = [x - i, y - j];
            const k = j * size + i;
            const [a, b, c, d] = [ground[k], ground[k + 1], ground[k + size], ground[k + size + 1]];
            const gx = (b - a) * (1 - v) + (d - c) * v;
            const gy = (c - a) * (1 - u) + (d - b) * u;
            dx = dx * 0.25 - gx * 0.75;
            dy = dy * 0.25 - gy * 0.75;
            const length = Math.hypot(dx, dy);
            if (length < 1e-5) break;
            dx /= length;
            dy /= length;
            x += dx;
            y += dy;
            if (x < 3 || y < 3 || x > size - 4 || y > size - 4) break;
            const [I, J] = [x | 0, y | 0];
            const [U, V] = [x - I, y - J];
            const K = J * size + I;
            const drop = (ground[K] * (1 - U) + ground[K + 1] * U) * (1 - V) + (ground[K + size] * (1 - U) + ground[K + size + 1] * U) * V
                - ((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v);
            const room = Math.max(-drop / STEP, 0.02) * speed * water * 5;
            let moved;
            if (load > room || drop > 0) moved = drop > 0 ? Math.min(drop, load) : (load - room) * 0.25;
            else moved = -Math.min((room - load) * 0.2, -drop) * (1 - steep[k] * 0.92);
            load -= moved;
            ground[k] += moved * (1 - u) * (1 - v);
            ground[k + 1] += moved * u * (1 - v);
            ground[k + size] += moved * (1 - u) * v;
            ground[k + size + 1] += moved * u * v;
            speed = Math.min(3, Math.sqrt(Math.max(0.05, speed * speed - drop * 0.1)));
            water *= 0.98;
        }
    }
}

export async function blackTusk(file) {
    const { data, info } = await sharp(file).toColourspace("grey16").raw({ depth: "ushort" }).toBuffer({ resolveWithObject: true });
    const coarse = Float32Array.from(new Uint16Array(data.buffer, data.byteOffset, info.width * info.height), (v) => v / 10);
    const ratio = COARSE / STEP;
    const size = info.width * ratio;
    const base = new Float32Array(size * size);
    const cell = (i, j) => coarse[Math.min(info.width - 1, Math.max(0, j)) * info.width + Math.min(info.width - 1, Math.max(0, i))];
    for (let j = 0; j < size; j++) {
        for (let i = 0; i < size; i++) {
            const [x, y] = [i / ratio, j / ratio];
            const [a, b] = [x | 0, y | 0];
            const row = (n) => cubic(cell(a - 1, b + n), cell(a, b + n), cell(a + 1, b + n), cell(a + 2, b + n), x - a);
            base[j * size + i] = cubic(row(-1), row(0), row(1), row(2), y - b);
        }
    }

    const steep = new Float32Array(size * size);
    for (let j = 3; j < size - 3; j++) {
        for (let i = 3; i < size - 3; i++) {
            const k = j * size + i;
            steep[k] = smooth(0.95, 1.5, Math.hypot(base[k + 2] - base[k - 2], base[k + 2 * size] - base[k - 2 * size]) / (4 * STEP));
        }
    }

    const ground = base.slice();
    for (let j = 0; j < size; j++) {
        for (let i = 0; i < size; i++) ground[j * size + i] += layers(i / 60, j / 60, 5) * 22 * (1 - steep[j * size + i]);
    }
    erode(ground, size, steep, 1_000_000);

    // The summit in this grid, in metres: high at the north-east end, slanting down to the south-west.
    const slab = (x, y) => {
        const along = (x - 4160) * 0.74 - (y - 4016) * 0.67;
        return 2319 + (along < 0 ? along * 0.42 : -along * 0.5) + noise(x / 16, y / 16) * 7;
    };
    const out = ground.slice();
    for (let j = 8; j < size - 8; j++) {
        for (let i = 8; i < size - 8; i++) {
            const k = j * size + i;
            const near = smooth(230, 110, Math.hypot(i - 1048, j - 1010));
            if (!near) continue;
            // Moving the ground sideways carves upright columns into a wall and does nothing on a slope.
            const shift = (n) => noise(i / 2.6 + n, j / 2.6) * 1.6 + noise(i / 6 + n, j / 6) * 5.5 + noise(i / 14 + n, j / 14) * 7;
            const x = Math.min(size - 2, Math.max(0, i + shift(0) * near * steep[k]));
            const y = Math.min(size - 2, Math.max(0, j + shift(40) * near * steep[k]));
            const [a, b] = [x | 0, y | 0];
            const [u, v] = [x - a, y - b];
            const at = b * size + a;
            let z = (ground[at] * (1 - u) + ground[at + 1] * u) * (1 - v) + (ground[at + size] * (1 - u) + ground[at + size + 1] * u) * v;
            // The second tower ends in broken teeth.
            const teeth = smooth(130, 90, Math.hypot(i * STEP - 4310, j * STEP - 3890)) * smooth(2105, 2150, z);
            z += teeth * (noise(i / 5, j / 5) * 34 + noise(i / 2.2, j / 2.2) * 14 + 8);
            const tower = smooth(150, 100, Math.hypot(i * STEP - 4130, j * STEP - 4060)) * smooth(2205, 2243, z);
            z += (slab(i * STEP, j * STEP) - z) * clamp(tower);
            out[k] = z;
        }
    }
    return { data: out, width: size, height: size, step: STEP };
}
