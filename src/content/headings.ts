/** `sub` holds the smaller headings inside a section. They show up indented in the contents list. */
export type Section = { title: string; sub: string[] };

export const headingId = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** `[text](url)`, `code`, **bold** and _italics_ down to the plain text the reader sees. */
const plain = (markdown: string) => markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]|\b_|_\b/g, "").trim();

/** Reads the `##` and `###` headings of a writeup, skipping code snippets. */
export function readSections(source: string) {
    const sections: Section[] = [];
    const ids = new Set<string>();

    for (const [, marks, text] of source.replace(/^(```+|~~~+)[\s\S]*?^\1/gm, "").matchAll(/^(##|###) +(.+)$/gm)) {
        const title = plain(text);
        const id = headingId(title);
        if (ids.has(id)) throw new Error(`Two headings are called "${title}". Each one needs its own name so it can be linked to.`);
        ids.add(id);

        if (marks === "##") sections.push({ title, sub: [] });
        else if (sections.length) sections[sections.length - 1].sub.push(title);
        else throw new Error(`"### ${title}" needs a "##" heading above it.`);
    }

    return sections;
}
