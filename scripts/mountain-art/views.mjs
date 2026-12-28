// Sources and credits are in source/README.md.
export const output = "../../public/art";

/** Each mountain has one camera and one light, shared by all its crops. Angles are in degrees, distances in metres. */
export const mountains = {
    tantalus: {
        file: "./source/tantalus.png",
        step: 4,
        scale: 0.2,
        // Hand edits, in metres. The real summit has two horns of almost equal height.
        edits: [
            { x: 5552, y: 5020, radius: 150, metres: 34 },
            { x: 5552, y: 5020, radius: 70, metres: 8 },
            { x: 5468, y: 5248, radius: 120, metres: -38 },
        ],
        summit: { x: 5552, y: 5020, z: 2645 },
        yaw: -16,
        distance: 9000,
        eye: 1500,
        lift: 1.35,
        sun: { side: 66, height: 9 },
        treeline: 1450,
        valley: [1150, 1900],
    },
    tusk: {
        file: "./source/black-tusk.png",
        summit: { x: 4152, y: 4008, z: 2319 },
        yaw: 207,
        distance: 5000,
        eye: 2050,
        // Starts in the valley, past a hill that would block the view.
        near: 1950,
        lift: 1.25,
        sun: { side: 54, height: 9 },
        treeline: 1450,
        valley: [1500, 2020],
    },
};

const ramp = (from, to, value) => {
    const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return t * t * (3 - 2 * t);
};

const wide = {
    size: [1920, 720],
    focal: 2700,
    summit: [1560, 45],
    fade: (x, y) => ramp(0.2, 0.6, x) * (1 - 0.8 * ramp(0.5, 0.85, y)),
};

const narrow = {
    size: [600, 480],
    focal: 1800,
    summit: [450, 30],
    fade: (x, y) => ramp(0.3, 0.62, x) * (1 - 0.8 * ramp(0.4, 0.7, y)),
};

/**
 * Sizes are in CSS pixels and pitch is the distance between dots. focal is the zoom and summit is where
 * the top lands. fade takes 0 to 1 across and down. dots draws round dots instead of squares.
 */
export const views = {
    a: { ...wide, pitch: 3 },
    "a-coarse": { ...wide, pitch: 5 },
    "a-small": { ...narrow, pitch: 3 },
    "a-small-coarse": { ...narrow, pitch: 5 },
    side: { mountain: "tusk", size: [1920, 720], pitch: 3, focal: 3100, summit: [1560, 45], fade: (x, y) => ramp(0.2, 0.68, x) * (1 - 0.8 * ramp(0.5, 0.85, y)) * (1 - ramp(0.7, 0.97, y)) },
    "side-small": { mountain: "tusk", size: [600, 480], pitch: 3, focal: 2300, summit: [430, 30], fade: (x, y) => ramp(0.3, 0.6, x) * (1 - 0.8 * ramp(0.45, 0.8, y)) * (1 - ramp(0.7, 0.97, y)) },
    b: { size: [576, 152], pitch: 4, dots: true, focal: 960, lift: 1.1, summit: [404, 8], fade: (x, y) => ramp(-0.05, 0.2, x) * ramp(1, 0.88, x) * (1 - ramp(0.75, 1, y)) },
    "b-small": { size: [340, 128], pitch: 4, dots: true, focal: 800, lift: 1.1, summit: [222, 6], fade: (x, y) => ramp(-0.05, 0.25, x) * ramp(1, 0.88, x) * (1 - ramp(0.75, 1, y)) },
    c: { size: [1200, 960], pitch: 3, focal: 4600, lift: 1.8, summit: [1170, 60], drift: { amount: 0.09, reach: 9, from: 0.52 }, fade: (x, y) => ramp(0.22, 0.6, x) * (1 - ramp(0.7, 1, y)) },
    "c-small": { size: [390, 480], pitch: 3, focal: 2700, lift: 1.3, summit: [354, 30], drift: { amount: 0.06, reach: 6, from: 0.4 }, fade: (x) => ramp(0.1, 0.5, x) },
};
