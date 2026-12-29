import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import Clip from "./clip";

const inPublic = (src: string) => path.join(process.cwd(), "public", src);

type FigureProps = { src?: string; alt?: string; title?: string };

/** `![alt](/projects/x/photo.webp "caption")`. An `.mp4` becomes a looping clip and needs a still with the same name. */
export default async function Figure({ src = "", alt = "", title }: FigureProps) {
    const clip = src.endsWith(".mp4");
    const still = clip ? src.replace(".mp4", ".webp") : src;
    if (!existsSync(inPublic(src))) throw new Error(`No file at public${src}`);
    if (!existsSync(inPublic(still))) throw new Error(`${src} needs a still picture at public${still}`);

    const { width, height } = await sharp(inPublic(still)).metadata();
    const small = still.replace(/(\.\w+)$/, "-800$1");

    return (
        // Large pictures reach into the empty right side on wide screens, unless they share a row.
        <figure className={`min-w-0 ${width >= 1500 ? "xl:[:not([data-row])>&]:-mr-52" : ""}`}>
            {clip
                ? <Clip src={src} poster={still} alt={alt} width={width} height={height} />
                : (
                    <img
                        src={src}
                        srcSet={existsSync(inPublic(small)) ? `${small} 800w, ${src} ${width}w` : undefined}
                        sizes="(min-width: 1280px) 880px, calc(100vw - 48px)"
                        alt={alt}
                        width={width}
                        height={height}
                        loading="lazy"
                        decoding="async"
                        className="h-auto w-full"
                    />
                )}
            {title && <figcaption className="mt-2.5 text-sm text-zinc-400">{title}</figcaption>}
        </figure>
    );
}
