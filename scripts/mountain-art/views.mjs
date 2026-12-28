// Sources and credits are in source/README.md.
export const output = "../../public/art";

/** One camera and one light, shared by all the crops. Angles are in degrees, distances in metres. */
const tantalus = {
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
};

export const mountains = {
    tantalus,
    // The same rock, stretched to Black Tusk's skyline. No open survey shows the real tower in enough detail.
    tusk: {
        ...tantalus,
        edits: [],
        summit: { x: 5552, y: 5020, z: 2740 },
        sun: { side: 62, height: 9 },
        shape: {
            base: 1950,
            // Metres right of the summit, then metres above sea level.
            profile: [
                [-767, 2357], [-583, 2407], [-400, 2486], [-317, 2535], [-257, 2639], [-207, 2678], [-100, 2703], [0, 2740],
                [47, 2730], [70, 2617], [90, 2500], [113, 2447], [140, 2478], [200, 2502], [240, 2480], [300, 2520],
                [420, 2540], [500, 2492], [545, 2400], [650, 2290], [867, 2259], [1200, 2197], [1733, 2135],
            ],
        },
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
    side: { ...wide, mountain: "tusk", pitch: 3 },
    "side-small": { ...narrow, mountain: "tusk", pitch: 3 },
    b: { size: [576, 152], pitch: 4, dots: true, focal: 960, lift: 1.1, summit: [404, 8], fade: (x, y) => ramp(-0.05, 0.2, x) * ramp(1, 0.88, x) * (1 - ramp(0.75, 1, y)) },
    "b-small": { size: [340, 128], pitch: 4, dots: true, focal: 800, lift: 1.1, summit: [222, 6], fade: (x, y) => ramp(-0.05, 0.25, x) * ramp(1, 0.88, x) * (1 - ramp(0.75, 1, y)) },
    c: { size: [1200, 960], pitch: 3, focal: 4600, lift: 1.8, summit: [1170, 60], drift: { amount: 0.09, reach: 9, from: 0.52 }, fade: (x, y) => ramp(0.22, 0.6, x) * (1 - ramp(0.7, 1, y)) },
    "c-small": { size: [390, 480], pitch: 3, focal: 2700, lift: 1.3, summit: [354, 30], drift: { amount: 0.06, reach: 6, from: 0.4 }, fade: (x) => ramp(0.1, 0.5, x) },
};
