import { smooth } from "./render.mjs";

const RAD = Math.PI / 180;

/**
 * Stretches rock up or down so that its skyline, as seen by the camera, follows another mountain's profile.
 * The profile is [metres right of the summit, metres above sea level]. Its ends blend into the real skyline.
 */
export function reshape({ data, width, height, step }, { summit, yaw, distance, eye }, { profile, base, blend = 120, soften = 24 }) {
    const [c, s] = [Math.cos(yaw * RAD), Math.sin(yaw * RAD)];
    const reach = 2400;
    const bin = 4;
    const bins = (2 * reach) / bin + 1;
    // Where a point appears: metres right of the summit and apparent height, both at the summit's distance.
    const seen = (i, j) => {
        const [dx, dy] = [i * step - summit.x, j * step - summit.y];
        const zoom = distance / (distance + dx * c + dy * s);
        return [(dy * c - dx * s) * zoom, zoom];
    };
    const crest = new Float32Array(bins);
    for (let j = 0; j < height; j++) {
        for (let i = 0; i < width; i++) {
            const [right, zoom] = seen(i, j);
            const n = Math.round((right + reach) / bin);
            if (n >= 0 && n < bins) crest[n] = Math.max(crest[n], (data[j * width + i] - eye) * zoom + eye);
        }
    }
    const [first, last] = [profile[0], profile[profile.length - 1]];
    const gain = crest.map((_, n) => {
        const right = n * bin - reach;
        let sum = 0;
        let weight = 0;
        for (let m = Math.max(0, n - 30); m <= Math.min(bins - 1, n + 30); m++) {
            const w = Math.exp(-((((m - n) * bin) / soften) ** 2));
            sum += crest[m] * w;
            weight += w;
        }
        const real = sum / weight;
        const at = profile.findIndex(([x]) => x > right);
        const [a, b] = at < 1 ? (right < first[0] ? [first, first] : [last, last]) : [profile[at - 1], profile[at]];
        const wanted = a[1] + (b[1] - a[1]) * (a === b ? 0 : (right - a[0]) / (b[0] - a[0]));
        const mix = smooth(first[0] - blend, first[0] + blend, right) * smooth(last[0] + blend, last[0] - blend, right);
        return 1 + mix * ((wanted - base) / Math.max(80, real - base) - 1);
    });
    const out = data.slice();
    for (let j = 0; j < height; j++) {
        for (let i = 0; i < width; i++) {
            const [right, zoom] = seen(i, j);
            const u = (right + reach) / bin;
            if (u < 0 || u >= bins - 1) continue;
            const n = u | 0;
            const k = j * width + i;
            const z = (data[k] - eye) * zoom + eye;
            if (z > base) out[k] = (base + (z - base) * (gain[n] + (gain[n + 1] - gain[n]) * (u - n)) - eye) / zoom + eye;
        }
    }
    return { data: out, width, height, step };
}
