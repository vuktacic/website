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

/** Writeups by project slug. A project without one just shows its title, description, links and picture. */
export const sections: Record<string, Section[]> = {
    vcpu: [
        { title: "why build a cpu", blocks: [] },
        {
            title: "architecture & instruction set",
            blocks: [],
            sub: [
                { title: "the datapath", blocks: [{ kind: "missing", text: "a block diagram. The repo has the ISA table and state table, but no drawing of the datapath." }] },
                { title: "20 instructions", blocks: [] },
                { title: "fitting programs in 32 bytes", blocks: [] },
            ],
        },
        {
            title: "verilog",
            blocks: [],
            sub: [
                { title: "testing it", blocks: [{ kind: "picture", caption: "The full-chip test in GTKWave.", picture: { src: "/projects/vcpu/waveform.webp", alt: "GTKWave showing clock, control and output signals during a test", width: 1520, height: 738 } }] },
                { title: "running it on an fpga", blocks: [{ kind: "missing", text: "a photo or video still of the FPGA running it." }] },
            ],
        },
        {
            title: "physical design & fabrication",
            blocks: [],
            sub: [
                { title: "fixing slew violations", blocks: [] },
                { title: "the finished layout", blocks: [{ kind: "picture", caption: "The finished layout, 0.33 mm on a side.", picture: { src: "/projects/vcpu/gds.webp", alt: "Top-down render of the vcpu chip layout", width: 1000, height: 938 } }] },
                { title: "getting it made", blocks: [{ kind: "missing", text: "when the chips are due back." }] },
            ],
        },
        { title: "resources", blocks: [] },
    ],
};
