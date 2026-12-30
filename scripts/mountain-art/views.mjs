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

// Leave a longer trail of dots low on the slope, below the bright snow on the left peak.
// Apply this before dithering so the original colours and dot pitch survive the fade.
const leftShoulder = (x, y) => ramp(0.43 - 0.07 * ramp(0.42, 0.7, y), 0.65, x) ** 1.6;
const desktopFade = (x, y) => ramp(0.08, 0.5, x) * (1 - 0.7 * ramp(0.6, 1, y));

/** Crops of the edited photo in black-tusk.mjs. zoom is photo pixels per dot. */
export const photos = {
    "black-tusk": {
        size: [1920, 720],
        zoom: 2.1,
        summit: [1584, 24],
        fade: (x, y) => desktopFade(x, y) * leftShoulder(x, y),
        lightFade: (x, y) => edges(x, y) * leftShoulder(x, y),
    },
    "black-tusk-small": {
        size: [600, 480],
        zoom: 3.3,
        summit: [426, 24],
        fade: (x, y) => ramp(0, 0.35, x) * (1 - 0.85 * ramp(0.5, 0.9, y)),
    },
};

/** The hover light reaches the dark parts too, so it only fades at the edges of the image. */
export const edges = (x, y) => ramp(0, 0.12, x) * (1 - ramp(0.8, 1, y));

/** The same framing for all lighting studies. A tighter crop increases the summit's size by 15%. */
const studies = ["planes", "relief", "engraving"];
for (const study of studies) {
    for (const suffix of ["", "-small"]) {
        const base = photos[`black-tusk${suffix}`];
        photos[study + suffix] = {
            size: base.size,
            fade: suffix ? base.fade : desktopFade,
            study,
            map: `study${suffix}`,
            zoom: base.zoom / 1.15,
            summit: suffix ? [426, 24] : [1560, 45],
        };
    }
}
