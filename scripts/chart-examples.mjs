// Writes the made-up datasets on the internal chart page. Same numbers every time.
// Run: node scripts/chart-examples.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

let seed = 7;
const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const noise = (size) => size * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
const round = (value, digits) => Number(value.toFixed(digits));
const range = (count) => Array.from({ length: count }, (_, i) => i);
const save = (name, data) => writeFileSync(fileURLToPath(new URL(`../src/content/data/examples/${name}.json`, import.meta.url)), `${JSON.stringify(data)}\n`);

/** Loss over 60 epochs. Without dropout the validation loss turns back up. */
const curve = (floor, rate, climb, wobble) => range(60).map((i) => [i + 1, round(floor + 1.9 * Math.exp(-i / rate) + climb * Math.max(0, i - 22) ** 1.25 + noise(wobble), 4)]);
save("loss", [
    { name: "without dropout", data: [{ name: "training", points: curve(0.11, 9, 0, 0.012), quiet: true }, { name: "validation", points: curve(0.42, 8, 0.0052, 0.022) }] },
    { name: "with dropout", data: [{ name: "training", points: curve(0.27, 11, 0, 0.016), quiet: true }, { name: "validation", points: curve(0.36, 10, 0, 0.018) }] },
]);

/** Range errors of a sensor in millimetres, before and after calibration. */
save("errors", [
    { name: "raw", quiet: true, values: range(1400).map(() => round(14 + noise(11) + (random() < 0.08 ? 18 * random() : 0), 1)) },
    { name: "calibrated", values: range(1400).map(() => round(0.6 + noise(5.5), 1)) },
]);

/** Measured against true distance, in metres. */
save("range", [{ name: "readings", points: range(170).map(() => { const far = 0.3 + 7.5 * random(); return [round(far, 3), round(far * 1.018 + noise(0.05 + 0.028 * far), 3)]; }) }]);

/**
 * A drive around a block. GPS reads once a second with about 4 m of error and drops out for a while. A Kalman filter
 * runs at 10 Hz on a noisy accelerometer and corrects itself with GPS whenever there is some.
 */
const seconds = 90;
const hertz = 10;
const place = (t) => {
    const u = (2 * Math.PI * t) / seconds;
    return [130 * Math.cos(u) + 34 * Math.cos(2 * u + 0.6) + 10 * Math.sin(5 * u), 78 * Math.sin(u) + 20 * Math.sin(3 * u) + 6 * Math.cos(4 * u)];
};
const h = 1 / hertz;
const axisFilter = (axis) => {
    let [position, speed] = [place(0)[axis], (place(h)[axis] - place(-h)[axis]) / (2 * h)];
    let [pp, pv, vv] = [4, 0, 0.5];
    return {
        step(t, reading) {
            const pushed = (place(t + h)[axis] - 2 * place(t)[axis] + place(t - h)[axis]) / h ** 2 + noise(0.25) + 0.05;
            position += speed * h + (pushed * h * h) / 2;
            speed += pushed * h;
            const q = 0.03;
            [pp, pv, vv] = [pp + 2 * h * pv + h * h * vv + (q * h ** 3) / 3, pv + h * vv + (q * h * h) / 2, vv + q * h];
            if (reading !== undefined) {
                const [kp, kv] = [pp / (pp + 16), pv / (pp + 16)];
                const miss = reading - position;
                position += kp * miss;
                speed += kv * miss;
                [pp, pv, vv] = [(1 - kp) * pp, (1 - kp) * pv, vv - kv * pv];
            }
            return position;
        },
    };
};
const [east, north] = [axisFilter(0), axisFilter(1)];
const lost = [64, 76];
const track = { seconds, lost, truth: [], gps: [], fused: [] };
for (let i = 0; i <= seconds * hertz; i++) {
    const t = i * h;
    const [x, y] = place(t);
    const fix = i % hertz === 0 && !(t > lost[0] && t < lost[1]) ? [x + noise(4), y + noise(4)] : undefined;
    const estimate = [east.step(t, fix?.[0]), north.step(t, fix?.[1])];
    if (fix) track.gps.push([t, round(fix[0], 1), round(fix[1], 1)]);
    if (i % 3 === 0) {
        track.truth.push([round(x, 2), round(y, 2)]);
        track.fused.push([round(estimate[0], 2), round(estimate[1], 2)]);
    }
}
save("gps", track);

/** Speed along a straight test run, sampled at 20 Hz, and the acceleration worked out from it. */
const speedAt = (t) => 0.04 + 14 / (1 + Math.exp(-(t - 3.2) * 1.5)) - 6 / (1 + Math.exp(-(t - 8.5) * 2.4)) - 8 / (1 + Math.exp(-(t - 13) * 2)) + 0.03 * Math.sin(t * 6);
const times = range(321).map((i) => i / 20);
save("run", {
    velocity: times.map((t) => [t, round(speedAt(t), 3)]),
    acceleration: times.map((t) => [t, round((speedAt(t + 0.05) - speedAt(t - 0.05)) / 0.1, 3)]),
});
