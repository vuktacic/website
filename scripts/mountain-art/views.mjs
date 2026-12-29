// The data source and its licence are in source/README.md.
export const output = "../../public/art";

/** One camera and one light, shared by all the crops. Angles are in degrees, distances in metres. */
export const mountain = {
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

const ramp = (from, to, value) => {
    const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return t * t * (3 - 2 * t);
};

/** Each dot is one pixel in the files and 3 CSS pixels on the page. */
export const pitch = 3;

/**
 * Sizes are in CSS pixels. focal is the zoom and summit is where the top lands. fade takes 0 to 1 across and down.
 */
export const views = {
    tantalus: {
        size: [1920, 720],
        focal: 2700,
        summit: [1560, 45],
        fade: (x, y) => ramp(0.2, 0.6, x) * (1 - 0.8 * ramp(0.5, 0.85, y)),
    },
    "tantalus-small": {
        size: [600, 480],
        focal: 1800,
        summit: [450, 30],
        fade: (x, y) => ramp(0.3, 0.62, x) * (1 - 0.8 * ramp(0.4, 0.7, y)),
    },
};

/** The picture shown when the site is shared. Drawn at full size on the page background, with no hover light. */
export const share = {
    size: [1200, 630],
    focal: 2100,
    summit: [700, 150],
    fade: (x, y) => ramp(0, 0.35, x) * (1 - 0.8 * ramp(0.6, 1, y)),
    background: "#09090b",
};

/** The hover light reaches the dark parts too, so it only fades at the edges of the image. */
export const edges = (x, y) => ramp(0, 0.12, x) * (1 - ramp(0.8, 1, y));
