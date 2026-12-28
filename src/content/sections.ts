export type Picture = { src: string; alt: string; width: number; height: number };

/** What a section can hold besides text. */
export type Block =
    | { kind: "picture"; picture: Picture; caption: string }
    | { kind: "pair"; pictures: [Picture, Picture]; caption: string }
    /** Something the repo doesn't answer. Clear these before shipping. */
    | { kind: "missing"; text: string };

export type Subsection = { title: string; blocks: Block[] };

/** `sub` adds smaller headings inside a section. They show up indented in the contents list. */
export type Section = Subsection & { sub?: Subsection[] };

/** Built from the title, so titles must be unique within a writeup. */
export const headingId = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Writeups by project slug. A project without one just shows its title, description, links and picture.
 *
 *     vcpu: [
 *         { title: "verilog", blocks: [], sub: [{ title: "testing it", blocks: [] }] },
 *     ],
 */
export const sections: Record<string, Section[] | undefined> = {};
