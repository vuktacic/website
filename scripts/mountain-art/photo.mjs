// Turns the two Black Tusk photos into tone maps between 0 and 1, with the sky removed, ready for dots.
import sharp from "sharp";
import { clamp, smooth } from "./render.mjs";

/** Straight lines between points, as a function of x. Runs on at the same angle past either end. */
const line = (points) => (x) => {
    let i = points.findIndex(([px]) => x <= px);
    i = i < 0 ? points.length - 1 : Math.max(1, i);
    const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
    return ay + ((by - ay) * (x - ax)) / (bx - ax);
};

function blur(from, width, height, radius) {
    let input = from;
    for (let pass = 0; pass < 2; pass++) {
        for (const [length, count, step, stride] of [[width, height, 1, width], [height, width, width, 1]]) {
            const out = new Float32Array(input.length);
            for (let n = 0; n < count; n++) {
                const at = (i) => input[n * stride + Math.min(length - 1, Math.max(0, i)) * step];
                let sum = 0;
                for (let i = -radius; i <= radius; i++) sum += at(i);
                for (let i = 0; i < length; i++) {
                    out[n * stride + i * step] = sum / (2 * radius + 1);
                    sum += at(i + radius + 1) - at(i - radius);
                }
            }
            input = out;
        }
    }
    return input;
}

/** Slow variation along the skyline, so the bright edge comes and goes. */
const broken = (x) => 0.55 + 0.45 * Math.sin(x * 0.11) * Math.sin(x * 0.043 + 1.3) + 0.25 * Math.sin(x * 0.37);

// Traced from the winter photo, where the shaded slope and the sky are nearly the same blue.
const frontSkyline = line([
    [0, 302], [50, 283], [100, 281], [180, 292], [240, 294], [262, 280], [290, 272], [320, 250], [345, 238], [375, 222], [432, 225], [455, 214], [470, 207],
    [472, 180], [480, 160], [492, 130], [510, 108], [525, 95], [540, 92], [552, 97], [558, 120], [570, 140], [576, 170], [582, 200], [587, 232],
    [597, 235], [627, 253], [687, 287], [737, 315], [777, 332], [797, 337], [823, 360], [827, 377], [850, 393], [870, 402], [913, 392], [930, 377], [997, 368], [1024, 370],
]);
// The far mountains behind the ridge are left out, so this one is traced too and then snapped to the photo.
const sideSkyline = line([
    [0, 520], [120, 455], [240, 405], [300, 372], [360, 335], [400, 285], [450, 262], [490, 257], [550, 262], [600, 272], [655, 275], [685, 285], [730, 270],
    [770, 250], [805, 232], [840, 225], [875, 226], [910, 230], [940, 248], [960, 262], [1000, 278], [1040, 278], [1100, 288], [1150, 275], [1200, 248],
    [1235, 222], [1257, 203], [1285, 188], [1330, 165], [1375, 135], [1385, 118], [1410, 98], [1440, 83], [1465, 70], [1500, 55], [1535, 43], [1562, 40],
    [1570, 62], [1578, 90], [1585, 115], [1588, 150], [1598, 180], [1610, 190], [1622, 175], [1633, 170], [1645, 182], [1670, 186], [1688, 175], [1695, 165],
    [1725, 165], [1740, 175], [1770, 182], [1795, 188], [1803, 215], [1808, 245], [1830, 262], [1838, 300], [1842, 325], [1900, 350], [1980, 380],
    [2040, 400], [2070, 413], [2110, 406], [2300, 425],
]);

const photos = {
    /** Summer light from the left. Forest and grass are dropped, dark rock goes black, and snow and pale scree glow. */
    side: {
        file: "./source/black-tusk-side.jpg",
        top: { x: 1558, y: 40 },
        below: sideSkyline,
        snap: 9,
        detail: [1, 9],
        tone({ red, green, blue, light, fine, broad, wide, vast, k, x, y, depth }) {
            const leaf = smooth(0.015, 0.06, green[k] - Math.max(red[k], blue[k]));
            const snow = smooth(0.72, 0.9, light[k]);
            const local = fine[k] - broad[k];
            const form = wide[k] - vast[k];
            // Light falls off away from the tower, the way the last sun does.
            const reach = Math.exp(-(((x - 1450) / 620) ** 2)) * 0.75 + 0.35;
            const lit = smooth(0.27, 0.6, wide[k]);
            const cliff = x > 1380 && x < 1850 ? smooth(0.3, 0.16, wide[k]) * smooth(400, 300, y) : 0;
            const slope = clamp(0.5 + (fine[k - 2] - fine[k + 2]) * -5);
            const scree = lit * (0.1 + 0.42 * smooth(-0.05, 0.09, form) + 0.3 * smooth(-0.01, 0.05, local)) + 4 * Math.max(0, local - 0.006) * (0.2 + lit);
            const columns = 0.03 + 3.2 * Math.max(0, fine[k] - vast[k] * 0.55 - 0.05) * slope + 5 * Math.max(0, local - 0.004);
            const rock = reach * (scree * (1 - cliff) + clamp(columns) * 1.5 * cliff) + 0.012;
            const edge = smooth(9, 2, depth) * clamp(broken((x + y) / 3)) * (x > 1380 ? 0.9 : 0.6);
            return (rock * (1 - leaf) * (1 - snow) + snow * (0.78 + 0.22 * smooth(0.86, 0.97, light[k]) + 0.8 * local) * (0.55 + 0.45 * reach)) * smooth(620, 420, y) + edge;
        },
    },
    /** Low winter sun from the left. Red is strong only where the sun lands, so it is the light map. */
    front: {
        file: "./source/black-tusk-front.jpg",
        top: { x: 538, y: 92 },
        below: frontSkyline,
        tone({ red, blue, fine, broad, k, x, depth }) {
            const sun = smooth(0.42, 0.95, red[k]);
            const glow = Math.pow(smooth(0.72, 1.02, red[k]), 1.3);
            const detail = red[k] - broad[k];
            const slope = (fine[k + 3] - fine[k - 3]) * 1.6;
            const shade = 0.008 + 0.2 * smooth(0.36, 0.66, blue[k]);
            const edge = smooth(5, 1, depth) * clamp(broken(x)) * (x > 575 ? 0.45 : 0.3);
            return shade * (1 - sun) + sun * clamp(0.16 + 0.42 * glow + detail * 2.4 - slope * 1.8) + edge;
        },
    },
};

export async function plate(name, resolve) {
    const photo = photos[name];
    const { data, info: { width, height, channels } } = await sharp(resolve(photo.file)).raw().toBuffer({ resolveWithObject: true });
    const [red, green, blue] = [0, 1, 2].map((c) => Float32Array.from({ length: width * height }, (_, k) => data[k * channels + c] / 255));
    const light = red.map((r, k) => 0.35 * r + 0.5 * green[k] + 0.15 * blue[k]);

    const ridge = Float32Array.from({ length: width }, (_, x) => {
        if (!photo.sky) return photo.below(x);
        const isSky = (y) => photo.sky(red[y * width + x] * 255, green[y * width + x] * 255, blue[y * width + x] * 255);
        let y = 0;
        while (y < height - 4 && (isSky(y) || isSky(y + 3))) y++;
        return y;
    });
    if (photo.snap) {
        for (let x = 0; x < width; x++) {
            let best = 0;
            const guess = ridge[x];
            for (let y = Math.max(3, Math.round(guess) - photo.snap); y <= guess + photo.snap && y < height - 4; y++) {
                const drop = light[(y - 2) * width + x] - light[(y + 2) * width + x];
                if (drop > best) [best, ridge[x]] = [drop, y];
            }
        }
        // One stray column would show as a spike.
        const rough = ridge.slice();
        for (let x = 2; x < width - 2; x++) ridge[x] = [...rough.subarray(x - 2, x + 3)].sort((a, b) => a - b)[2];
    }
    // Keep the bright sky out of the texture along the edge.
    for (let x = 0; x < width; x++) {
        const from = Math.min(height - 1, Math.round(ridge[x]) + 3) * width + x;
        for (let y = 0; y < Math.min(height, ridge[x] + 2); y++) for (const channel of [red, green, blue, light]) channel[y * width + x] = channel[from];
    }

    const base = name === "front" ? red : light;
    const [near, far] = photo.detail ?? [1, 16];
    const maps = { red, green, blue, light, fine: blur(base, width, height, near), broad: blur(base, width, height, far), wide: blur(base, width, height, 3), vast: blur(base, width, height, 40) };
    const tone = new Float32Array(width * height);
    for (let x = 3; x < width - 3; x++) {
        for (let y = Math.max(0, Math.round(ridge[x])); y < height; y++) {
            const k = y * width + x;
            // Distance to the sky, upwards or sideways, so sheer walls get a lit edge as well.
            let depth = y - ridge[x];
            for (let reach = 1; reach < 9 && reach < depth; reach++) {
                if (ridge[Math.min(width - 1, x + reach)] > y || ridge[Math.max(0, x - reach)] > y) depth = reach;
            }
            tone[k] = clamp(photo.tone({ ...maps, k, x, y, depth }));
        }
    }
    return { tone, width, height, top: photo.top, below: photo.below };
}

/** Averages the photo into dots. scale is page pixels per photo pixel, and summit is where the top lands. */
export function place({ tone, width, height, top, below }, { columns, rows, pitch, scale, summit }) {
    const out = new Float32Array(columns * rows);
    const samples = 5;
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            let sum = 0;
            let peak = 0;
            for (let n = 0; n < samples * samples; n++) {
                const x = Math.floor(top.x + ((column + ((n % samples) + 0.5) / samples) * pitch - summit[0]) / scale);
                const y = Math.floor(top.y + ((row + (Math.floor(n / samples) + 0.5) / samples) * pitch - summit[1]) / scale);
                // Past the left edge of the photo the shoulder runs on down into the dark.
                const shoulder = y > below(x) ? 0.02 + smooth(5, 1, y - below(x)) * 0.25 * clamp(broken(x)) : 0;
                const inside = x >= 3 && x < width - 3 && y >= 0 && y < height;
                const value = inside ? shoulder + (tone[y * width + x] - shoulder) * smooth(3, 130, x) : x < 3 ? shoulder : 0;
                sum += value;
                peak = Math.max(peak, value);
            }
            out[row * columns + column] = (sum / samples ** 2) * 0.8 + peak * 0.2;
        }
    }
    return out;
}
