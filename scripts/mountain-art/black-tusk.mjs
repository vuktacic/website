// Black Tusk from Panorama Ridge: a photo, edited by hand. The lists below are the edit. They cut out the
// skyline, bring out the rock in the dark parts, and repaint the light. Trees and grass go dark.
// All positions are [across, down] in pixels of the 2000 x 1207 photo.
import sharp from "sharp";
import { clamp, smooth } from "./render.mjs";

const SKYLINE = [[200, 402], [280, 369], [320, 355], [360, 335], [380, 318], [400, 305], [420, 292], [440, 289], [465, 288], [480, 290], [500, 291], [522, 297], [540, 285], [560, 277], [580, 264], [600, 253], [620, 245], [640, 237], [655, 228], [670, 221], [690, 217], [700, 219], [715, 222], [740, 221], [750, 230], [762, 240], [790, 256], [812, 267], [835, 273], [870, 278], [905, 284], [930, 281], [960, 269], [1000, 245], [1028, 227], [1031, 215], [1040, 214], [1042, 217], [1060, 206], [1090, 191], [1120, 172], [1132, 163], [1138, 148], [1150, 141], [1172, 130], [1180, 121], [1190, 114], [1220, 103], [1250, 91], [1268, 88], [1270, 91], [1276, 87], [1280, 94], [1288, 112], [1290, 125], [1296, 135], [1298, 150], [1300, 175], [1305, 195], [1312, 208], [1320, 212], [1327, 205], [1330, 196], [1336, 192], [1342, 197], [1345, 207], [1360, 204], [1364, 207], [1378, 202], [1381, 192], [1390, 189], [1400, 190], [1410, 189], [1430, 200], [1440, 198], [1450, 206], [1465, 203], [1474, 212], [1478, 225], [1478, 250], [1482, 258], [1490, 255], [1500, 268], [1503, 290], [1520, 297], [1560, 304], [1600, 314], [1650, 335], [1720, 364], [1760, 356], [1800, 365], [1880, 395], [2000, 425]];

/** Parts lit on their own: level is how bright the part is overall, detail how strongly its texture shows. */
const PARTS = [
    { name: "shoulder", level: 0.42, detail: 2, soft: 3, shape: [[880, 270], [1000, 240], [1132, 158], [1160, 150], [1212, 150], [1192, 180], [1130, 212], [1085, 236], [1000, 262], [930, 300], [880, 300]] },
    { name: "cap", level: 0.4, detail: 2.4, soft: 2, shape: [[1196, 153], [1232, 151], [1248, 157], [1259, 175], [1263, 205], [1240, 200], [1214, 190], [1188, 190], [1180, 184]] },
    { name: "tooth", level: 0.4, detail: 2.8, soft: 1.5, shape: [[1128, 164], [1130, 80], [1320, 80], [1322, 214], [1326, 240], [1300, 225], [1268, 207], [1262, 196], [1258, 172], [1248, 157], [1232, 151], [1200, 152], [1172, 160], [1157, 167], [1151, 160], [1138, 162]] },
    { name: "tower", level: 0.38, detail: 2.6, soft: 1.5, shape: [[1312, 225], [1320, 180], [1510, 180], [1510, 294], [1494, 292], [1440, 272], [1410, 268], [1375, 253], [1336, 243]] },
];

/**
 * The light, painted over the photo as soft strokes. Anything not listed stays in shadow. One bright pool on the
 * spur under the tooth, a lit shoulder leading up to it, and little else, so the peak stands out.
 */
const LIGHT = [
    // The bright pool, and where it runs out down the slope.
    { path: [[1130, 236], [1180, 216], [1240, 212]], width: 62, soft: 10, level: 1.08 },
    { path: [[1190, 230], [1120, 262], [1050, 292]], width: 74, soft: 15, level: 1.12 },
    { path: [[1070, 285], [1000, 316], [940, 344]], width: 66, soft: 18, level: 0.72 },
    { path: [[1218, 296], [1250, 280]], width: 26, soft: 7, level: 1 },
    // The shoulder: a bright edge, then quickly dark.
    { path: [[910, 284], [960, 268], [1030, 228], [1090, 192], [1134, 166]], width: 15, soft: 5, level: 1.25 },
    { path: [[1040, 232], [1110, 196], [1170, 172]], width: 30, soft: 9, level: 0.6 },
    // The tooth: lit along its left corner and top, a few streaks down the face, black on the sheer side.
    { path: [[1138, 156], [1156, 142], [1184, 124], [1224, 107], [1262, 96]], width: 17, soft: 5, level: 1.3 },
    { path: [[1160, 152], [1200, 134], [1240, 124]], width: 30, soft: 8, level: 0.6 },
    { path: [[1268, 98], [1258, 122], [1250, 146]], width: 15, soft: 4, level: 1.2 },
    { path: [[1262, 150], [1266, 190]], width: 13, soft: 4, level: 1 },
    { path: [[1204, 160], [1240, 162], [1256, 190]], width: 18, soft: 5, level: 0.7 },
    { path: [[1290, 120], [1292, 200]], width: 20, soft: 5, level: 0.22 },
    // The lower tower, catching light on the edges that face left.
    { path: [[1334, 196], [1330, 236]], width: 12, soft: 4, level: 1.1 },
    { path: [[1384, 194], [1380, 246]], width: 15, soft: 5, level: 1.05 },
    { path: [[1424, 206], [1426, 262]], width: 18, soft: 6, level: 0.8 },
    { path: [[1350, 232], [1470, 250]], width: 60, soft: 12, level: 0.36 },
    // Snow and crests further down, as quiet echoes.
    { path: [[1308, 232], [1340, 246], [1376, 254]], width: 7, soft: 2.5, level: 1 },
    { path: [[1330, 300], [1430, 306]], width: 44, soft: 16, level: 0.4 },
    { path: [[1256, 342], [1310, 378], [1370, 440], [1430, 530]], width: 36, soft: 12, level: 0.75 },
    { path: [[1330, 440], [1370, 560]], width: 150, soft: 36, level: 0.4 },
    { path: [[1090, 390], [1160, 360]], width: 60, soft: 20, level: 0.35 },
    // The knob on the left: its lit crest, a little of its ribs and the snow behind it.
    { path: [[556, 281], [600, 254], [650, 232], [694, 220]], width: 17, soft: 6, level: 0.95 },
    { path: [[560, 300], [620, 268], [676, 250]], width: 44, soft: 13, level: 0.5 },
    { path: [[690, 222], [672, 256], [660, 296]], width: 20, soft: 6, level: 0.75 },
    { path: [[650, 310], [600, 350], [540, 386]], width: 56, soft: 20, level: 0.42 },
    { path: [[726, 240], [740, 290]], width: 22, soft: 8, level: 0.4 },
    { path: [[768, 243], [800, 262], [836, 273]], width: 12, soft: 4, level: 0.95 },
    { path: [[775, 340], [890, 326]], width: 44, soft: 8, level: 0.24 },
];

const mix = (a, b, t) => a + (b - a) * t;
const line = (points) => points.map((point) => point.join(" ")).join("L");

export async function edit(file) {
    // The median takes out grain and pebbles but keeps edges sharp.
    const photo = sharp(await sharp(file).removeAlpha().median(3).png().toBuffer());
    const { width, height } = await photo.metadata();
    const { data } = await photo.clone().raw().toBuffer({ resolveWithObject: true });
    const size = width * height;

    const paint = async (body, soft) => {
        const image = sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`)).flatten({ background: "#000" });
        const { data: mask } = await (soft >= 0.3 ? image.blur(soft) : image).toColourspace("b-w").raw().toBuffer({ resolveWithObject: true });
        return Float32Array.from(mask, (v) => v / 255);
    };
    const blur = async (values, radius) => {
        const bytes = Buffer.from(Uint8Array.from(values, (v) => Math.round(255 * clamp(v))));
        const { data: soft } = await sharp(bytes, { raw: { width, height, channels: 1 } }).blur(radius).toColourspace("b-w").raw().toBuffer({ resolveWithObject: true });
        return Float32Array.from(soft, (v) => v / 255);
    };

    const bright = new Float32Array(size);
    const plants = new Float32Array(size);
    for (let k = 0; k < size; k++) {
        const [r, g, b] = [data[k * 3], data[k * 3 + 1], data[k * 3 + 2]].map((v) => v / 255);
        bright[k] = 0.35 * r + 0.45 * g + 0.2 * b;
        plants[k] = smooth(0.02, 0.09, g - Math.max(r * 0.93, b));
    }

    // Trust the traced line, except within a few pixels of it, where the photo decides: sky is far brighter than rock.
    const inside = await paint(`<path d="M${line(SKYLINE)}L${width} ${height}L0 ${height}Z" fill="#fff"/>`, 0);
    const near = await paint(`<path d="M${line(SKYLINE)}" fill="none" stroke="#fff" stroke-width="6"/>`, 0);
    const solid = new Float32Array(size);
    for (let k = 0; k < size; k++) {
        const x = k % width;
        const snowy = x > 765 && x < 1000;
        solid[k] = near[k] > 0.5 && !snowy ? smooth(0.46, 0.36, bright[k]) : inside[k];
    }

    // Averages rock with rock only. Letting the bright sky in would leave a dark band along the whole skyline.
    const rock = Float32Array.from(bright, (value, k) => value * solid[k]);
    const blurRock = async (radius) => {
        const [sum, share] = await Promise.all([blur(rock, radius), blur(solid, radius)]);
        return sum.map((value, k) => (share[k] > 0.02 ? value / share[k] : 0));
    };
    const [close, local9, broad, grass] = await Promise.all([blurRock(1.2), blurRock(9), blurRock(14), blur(plants, 1)]);
    // What the hover light uncovers: the texture of every part, trees included, evenly lit.
    const shape = await blurRock(2.5);
    const texture = Float32Array.from(bright, (value, k) => clamp(0.78 * (1 + ((value + (value - close[k]) - local9[k]) / (local9[k] + 0.08)) * 2.4)));
    return { bright, solid, shape, texture, width, height, close, local9, grass, broad, paint };
}

/** Original manually dodged and burned photograph, kept as the control. */
export async function original({ bright, solid, close, local9, grass, broad, paint }) {
    const size = solid.length;
    const tone = new Float32Array(size);
    for (let k = 0; k < size; k++) {
        const crisp = bright[k] + (bright[k] - close[k]) * 0.2;
        const local = crisp - broad[k];
        tone[k] = clamp((crisp - 0.12) * 1.25 + local * 0.8) ** 1.35;
        tone[k] *= 1 - 0.9 * grass[k];
        // Real snow is the only thing this bright and this colourless.
        tone[k] = Math.max(tone[k], smooth(0.86, 0.95, bright[k]));
    }
    for (const { shape, level, detail, soft } of PARTS) {
        const mask = await paint(`<path d="M${line(shape)}Z" fill="#fff"/>`, soft);
        for (let k = 0; k < size; k++) {
            if (!mask[k]) continue;
            const crisp = bright[k] + (bright[k] - close[k]) * 0.3;
            tone[k] = mix(tone[k], clamp(level * (1 + ((crisp - local9[k]) / (local9[k] + 0.06)) * detail)), mask[k]);
        }
    }
    const lit = new Float32Array(size);
    for (const { path, width: thick, soft, level } of LIGHT) {
        const mask = await paint(`<path d="M${line(path)}" fill="none" stroke="#fff" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"/>`, soft);
        for (let k = 0; k < size; k++) lit[k] = Math.max(lit[k], mask[k] * level);
    }
    // In shadow only the faintest trace of the rock is left. In the light, dark gullies close up and pale rock glows.
    for (let k = 0; k < size; k++) {
        const contrast = smooth(0.05, 0.8, tone[k]);
        tone[k] = clamp(0.022 + tone[k] * 0.07 + contrast * lit[k] * 0.92);
    }

    return tone;
}

/** Samples the edited photo once per dot. summit is in dots. */
export function crop({ tone, solid, shape, texture, width, height }, { columns, rows, zoom, summit, rim = true }) {
    const TOP = [1276, 87];
    const steps = Math.ceil(zoom) + 1;
    const dots = new Float32Array(columns * rows);
    const cover = new Float32Array(columns * rows);
    const facing = new Float32Array(columns * rows * 3);
    for (let k = 0; k < dots.length; k++) {
        const left = TOP[0] + ((k % columns) - summit[0]) * zoom;
        const top = TOP[1] + (Math.floor(k / columns) - summit[1]) * zoom;
        for (let n = 0; n < steps * steps; n++) {
            const x = Math.round(left + ((n % steps) / steps) * zoom);
            const y = Math.round(top + (Math.floor(n / steps) / steps) * zoom);
            if (x < 3 || y < 3 || x >= width - 3 || y >= height - 3) continue;
            const from = y * width + x;
            const part = solid[from] / (steps * steps);
            dots[k] += tone[from] * part;
            cover[k] += part;
            const right = (shape[from - 3] - shape[from + 3]) * 5;
            const up = 0.35 + (shape[from - 3 * width] - shape[from + 3 * width]) * 5;
            const length = Math.hypot(right, up, 1);
            facing[k * 3] += (right / length) * texture[from] * part;
            facing[k * 3 + 1] += (up / length) * texture[from] * part;
            facing[k * 3 + 2] += texture[from] * part / length;
        }
    }
    if (!rim) return { tone: dots, facing };
    // Low sun from the left: rock just under a skyline that faces it gets brighter, fading over a few dots.
    // This only lifts the rock's own texture, so it never turns into a drawn line.
    const top = Int32Array.from({ length: columns }, (_, x) => {
        let y = 0;
        while (y < rows - 1 && cover[y * columns + x] < 0.5) y++;
        return y;
    });
    for (let x = 4; x < columns - 4; x++) {
        const sun = smooth(0, 5, top[x - 4] - top[x + 4]);
        for (let down = 0; down < 9 && top[x] + down < rows; down++) {
            const k = (top[x] + down) * columns + x;
            dots[k] = clamp(dots[k] + sun * (1 - down / 9) ** 1.5 * (0.04 + dots[k] * 0.7));
        }
    }
    return { tone: dots, facing };
}
