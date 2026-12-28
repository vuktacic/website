export type Picture = { src: string; alt: string; width: number; height: number };

/** What a section can hold besides text. */
export type Block =
    | { kind: "picture"; picture: Picture; caption: string }
    | { kind: "pair"; pictures: [Picture, Picture]; caption: string }
    /** Something the repo doesn't answer. Clear these before shipping. */
    | { kind: "missing"; text: string };

export type Section = { title: string; blocks: Block[] };

/** Real media for the two prototype pages, in reading order. Text comes with the writeups. */
export const sections: Record<string, Section[]> = {
    vcpu: [
        { title: "why build a cpu", blocks: [] },
        { title: "architecture & instruction set", blocks: [{ kind: "missing", text: "a block diagram. The repo has the ISA table and state table, but no drawing of the datapath." }] },
        {
            title: "verilog",
            blocks: [{ kind: "picture", caption: "The full-chip test in GTKWave.", picture: { src: "/projects/vcpu/waveform.webp", alt: "GTKWave showing clock, control and output signals during a test", width: 1520, height: 738 } }],
        },
        {
            title: "physical design & fabrication",
            blocks: [
                { kind: "picture", caption: "The finished layout, 0.33 mm on a side.", picture: { src: "/projects/vcpu/gds.webp", alt: "Top-down render of the vcpu chip layout", width: 1000, height: 938 } },
                { kind: "missing", text: "a photo or video still of the FPGA running it, and when the chips are due back." },
            ],
        },
        { title: "resources", blocks: [] },
    ],
    vdar: [
        {
            title: "motivation & cost",
            blocks: [{ kind: "missing", text: "the real total. The purchase order says $143.06 CAD, but its lines add up to $148.57. The ESP32, connectors and wire aren't priced, and neither are the Fastenal bolts or the filament." }],
        },
        {
            title: "scanning mechanism",
            blocks: [
                {
                    kind: "pair",
                    caption: "CAD from the front and back.",
                    pictures: [
                        { src: "/projects/vdar/cad-front.webp", alt: "CAD of vdar from the front, sensor facing the viewer", width: 834, height: 874 },
                        { src: "/projects/vdar/cad-back.webp", alt: "CAD of vdar from the back, showing the sweeper motor", width: 807, height: 881 },
                    ],
                },
                { kind: "missing", text: "why belts, and why these pulley ratios. The assembly doc is still a placeholder." },
            ],
        },
        {
            title: "electronics & pcb",
            blocks: [
                {
                    kind: "pair",
                    caption: "The board populated, and from above.",
                    pictures: [
                        { src: "/projects/vdar/pcb.webp", alt: "Render of the vdar board with its ESP32 and motor drivers", width: 1128, height: 888 },
                        { src: "/projects/vdar/pcb-top.webp", alt: "Top view of the vdar board with labelled connectors", width: 1032, height: 1034 },
                    ],
                },
                { kind: "picture", caption: "Off-board wiring through the slip ring.", picture: { src: "/projects/vdar/wiring.webp", alt: "Wiring schematic from the board connectors through a 12-wire slip ring", width: 1065, height: 783 } },
            ],
        },
        { title: "sensor sync & data", blocks: [] },
        {
            title: "point cloud reconstruction",
            blocks: [{ kind: "picture", caption: "A room in vvis, with the wall, chair, monitor, laptop and bed labelled.", picture: { src: "/projects/vdar/scan-room.webp", alt: "Point cloud of a room, close points yellow and far points red", width: 1600, height: 1000 } }],
        },
        {
            title: "iterations, limits & results",
            blocks: [
                { kind: "picture", caption: "Saved in the repo as “density issue”.", picture: { src: "/projects/vdar/density.webp", alt: "Close-up of a scan with wide gaps between rows of points", width: 998, height: 410 } },
                { kind: "missing", text: "photos of earlier versions, and any accuracy check against a tape measure." },
            ],
        },
    ],
};
