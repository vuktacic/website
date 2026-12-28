import styles from "./mountain-art.module.css";

export const mountainArtVariants = ["side", "front", "a", "a-coarse", "b", "c"] as const;
export type MountainArtVariant = (typeof mountainArtVariants)[number];

const classes: Record<MountainArtVariant, string> = {
    side: styles.side,
    front: styles.front,
    a: styles.a,
    "a-coarse": `${styles.a} ${styles.coarse}`,
    b: styles.b,
    c: styles.c,
};

/** Decoration only. Place it last inside Landing: it starts where the content ends and takes up no room. */
export default function MountainArt({ variant }: { variant: MountainArtVariant }) {
    return <div aria-hidden="true" className={`${styles.art} ${classes[variant]}`} />;
}
