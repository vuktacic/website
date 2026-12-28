// Draws the ridge from elevation data: one ray per column, front to back, keeping whatever rises above
// what is already drawn. Returns light, snow and crest values per sample for the dither step.
const RAD = Math.PI / 180;
const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (from, to, value) => {
    const t = clamp((value - from) / (to - from));
    return t * t * (3 - 2 * t);
};

export function terrain({ data, width, height, step }, edits = []) {
    for (const { x, y, radius, metres } of edits) {
        const reach = Math.ceil((radius * 2.5) / step);
        const cx = Math.round(x / step);
        const cy = Math.round(y / step);
        for (let j = cy - reach; j <= cy + reach; j++) {
            for (let i = cx - reach; i <= cx + reach; i++) {
                data[j * width + i] += metres * Math.exp(-(((i - cx) * step) ** 2 + ((j - cy) * step) ** 2) / radius ** 2);
            }
        }
    }
    const at = (x, y) => {
        const u = x / step;
        const v = y / step;
        if (u < 0 || v < 0 || u >= width - 1 || v >= height - 1) return 0;
        const i = u | 0;
        const j = v | 0;
        const fx = u - i;
        const fy = v - j;
        const k = j * width + i;
        return (data[k] * (1 - fx) + data[k + 1] * fx) * (1 - fy) + (data[k + width] * (1 - fx) + data[k + width + 1] * fx) * fy;
    };
    return at;
}

/**
 * columns and rows are samples. focal is in samples, and summitX and summitY say where the summit lands,
 * so both sizes are crops of the same view.
 */
export function render(at, { summit, yaw, distance, eye, lift, sun, treeline }, { columns, rows, focal, summitX, summitY }) {
    const light = new Float32Array(columns * rows);
    const snow = new Float32Array(columns * rows);
    const depth = new Float32Array(columns * rows).fill(Infinity);
    const elevation = new Float32Array(columns * rows);
    const relief = new Float32Array(columns * rows);
    // Which way the ground faces on screen: right, up and towards the viewer.
    const normal = new Float32Array(columns * rows * 3);

    const eyeX = summit.x - Math.cos(yaw * RAD) * distance;
    const eyeY = summit.y - Math.sin(yaw * RAD) * distance;
    const horizon = summitY + ((summit.z - eye) * lift * focal) / distance;
    const azimuth = (yaw + 180 + sun.side) * RAD;
    const sunX = Math.cos(azimuth) * Math.cos(sun.height * RAD);
    const sunY = Math.sin(azimuth) * Math.cos(sun.height * RAD);
    const sunZ = Math.sin(sun.height * RAD);

    const lit = (x, y, z) => {
        for (let far = 16; far < 5000; far *= 1.1) {
            if (at(x + sunX * far, y + sunY * far) > z + sunZ * far + 4) return 0;
        }
        return 1;
    };

    for (let column = 0; column < columns; column++) {
        const across = (column - summitX) / focal;
        const dx = Math.cos(yaw * RAD) - Math.sin(yaw * RAD) * across;
        const dy = Math.sin(yaw * RAD) + Math.cos(yaw * RAD) * across;
        let top = rows;

        for (let far = 2500; far < distance + 5000 && top > 0; far += 3) {
            const x = eyeX + dx * far;
            const y = eyeY + dy * far;
            const z = at(x, y);
            if (z < 700) continue;
            const row = Math.max(0, Math.ceil(horizon - ((z - eye) * lift * focal) / far));
            if (row >= top) continue;

            const gx = (at(x + 7, y) - at(x - 7, y)) / 14;
            const gy = (at(x, y + 7) - at(x, y - 7)) / 14;
            const flat = 1 / Math.hypot(gx, gy, 1);
            const facing = Math.max(0, (sunZ - gx * sunX - gy * sunY) * flat);
            const value = facing > 0 ? facing * lit(x, y, z) : 0;

            // Snow stays on gentle ground and in hollows. Steep faces and ribs shed it.
            const wide = 28;
            const hollow = (at(x + wide, y) + at(x - wide, y) + at(x, y + wide) + at(x, y - wide)) / 4 - z;
            const slope = Math.acos(flat) / RAD;
            // Hollows read brighter and ribs darker, which keeps the gullies visible out of the sun.
            const shape = clamp(0.5 + hollow * 0.09);
            const cover = smooth(56, 42, slope - Math.max(-9, Math.min(16, hollow * 1.6))) * smooth(treeline - 250, treeline + 100, z);

            const steep = 1 / Math.hypot(gx * lift, gy * lift, 1);
            const right = (gx * Math.sin(yaw * RAD) - gy * Math.cos(yaw * RAD)) * lift * steep;
            const toward = (gx * Math.cos(yaw * RAD) + gy * Math.sin(yaw * RAD)) * lift * steep;

            for (let r = row; r < top; r++) {
                const k = r * columns + column;
                light[k] = clamp(value * (0.8 + 0.4 * shape));
                relief[k] = shape;
                snow[k] = cover;
                depth[k] = far;
                elevation[k] = z;
                normal[k * 3] = right;
                normal[k * 3 + 1] = steep;
                normal[k * 3 + 2] = toward;
            }
            top = row;
        }
    }
    return { light, snow, depth, elevation, relief, normal, columns, rows };
}

export { clamp, smooth };
