import type { Block, Picture } from "@/content/sections";

/** Reaches into the empty right side on wide screens. */
const wide = "xl:-mr-52";

export function Img({ picture, className = "" }: { picture: Picture; className?: string }) {
    return (
        <img
            src={picture.src}
            srcSet={`${picture.src.replace(".webp", "-800.webp")} ${Math.min(800, picture.width)}w, ${picture.src} ${picture.width}w`}
            sizes="(min-width: 1280px) 880px, calc(100vw - 48px)"
            alt={picture.alt}
            width={picture.width}
            height={picture.height}
            loading="lazy"
            decoding="async"
            className={`h-auto w-full ${className}`}
        />
    );
}

export function SectionBlock({ block }: { block: Block }) {
    if (block.kind === "missing") {
        return <p role="note" className="mt-8 border border-dashed border-[#ffa1ad] px-4 py-3 text-sm leading-relaxed text-[#ffa1ad]">Missing: {block.text}</p>;
    }

    // Narrow sources stay in the text column instead of being blown up.
    const spread = block.kind === "pair" || block.picture.width >= 1500;

    return (
        <figure className={`mt-8 ${spread ? wide : ""}`}>
            {block.kind === "pair"
                ? <div className="grid grid-cols-2 gap-3">{block.pictures.map((picture) => <Img key={picture.src} picture={picture} className="aspect-square object-cover" />)}</div>
                : <Img picture={block.picture} />}
            <figcaption className="mt-2.5 text-sm text-zinc-400">{block.caption}</figcaption>
        </figure>
    );
}
