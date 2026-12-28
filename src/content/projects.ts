export const disciplines = ["robotics", "electronics", "mechanical", "software", "machine learning", "community"] as const;
export type Discipline = (typeof disciplines)[number];

/** How deep the writeup goes. Preliminary sort, change `tier` below to move one. */
export type Tier = "short" | "case study" | "investigation";

export type ProjectLink = { label: string; href: string };

export type Project = {
    slug: string;
    title: string;
    year: number;
    disciplines: Discipline[];
    /** One line, for dense lists. */
    summary: string;
    /** The full card text from the current site. */
    description: string;
    image: string;
    alt: string;
    video?: string;
    links: ProjectLink[];
    tier: Tier;
};

export const projects: Project[] = [
    {
        slug: "vdar",
        title: "vdar",
        year: 2026,
        tier: "investigation",
        disciplines: ["electronics", "mechanical", "software"],
        summary: "a 3d lidar scanner for about $100, shown to the head of NASA",
        description: "built a low-cost 3d lidar scanner from scratch. custom mechanisms, circuit board + point cloud visualizer. presented to jared isaacman, head of NASA. 170k combined views",
        image: "/previews/vdar.webp",
        alt: "Completed vdar scanner beside a point cloud it captured",
        links: [
            { label: "github", href: "https://github.com/vuktacic/vdar" },
            { label: "video", href: "https://www.youtube.com/shorts/brxcMjVyBjw" },
        ],
    },
    {
        slug: "vcpu",
        title: "vcpu",
        year: 2026,
        tier: "case study",
        disciplines: ["electronics", "software"],
        summary: "an 8-bit cpu, from verilog to a chip that's being fabricated",
        description: "designed an 8-bit cpu. it's being fabricated as part of a shuttle sponsored by DeepAI. 30k views on X",
        image: "/previews/vcpu.webp",
        alt: "3D view of the vcpu chip layout with its wires lit up",
        links: [
            { label: "simulator", href: "https://cpu.vuktacic.com" },
            { label: "github", href: "https://github.com/vuktacic/vcpu" },
            { label: "post", href: "https://x.com/vuktacic/status/2136548967819399526" },
        ],
    },
    {
        slug: "shooter",
        title: "shooter & feeder",
        year: 2026,
        tier: "case study",
        disciplines: ["robotics", "mechanical"],
        summary: "flywheel shooter for our frc robot, aimed by camera localization",
        description: "designed and built shooter and feeder for our frc robot. characterized flywheel via system identification for feedforward control. machined in house incl. custom rack & pinion. distance and angle control via camera localization",
        image: "/previews/shooter.webp",
        video: "/previews/shooter-motion.mp4",
        alt: "Shooter and feeder CAD beside a demonstration of the built mechanism",
        links: [],
    },
    {
        slug: "creekside",
        title: "creekside robotics",
        year: 2026,
        tier: "short",
        disciplines: ["robotics", "community"],
        summary: "rebuilt my frc team from 5 to 35 members and took it to #1 in bc",
        description: "rebuilt my frc team from the ground up. scaled from 5 to 35 members, went from the bottom to #1 in the province, and worked on everything (cad, mechanical, electrical, software, business, outreach)",
        image: "/previews/frc.webp",
        alt: "Creekside Robotics team gathered around their competition robot",
        links: [{ label: "instagram", href: "https://www.instagram.com/byrnerobotics" }],
    },
    {
        slug: "chessbot",
        title: "chessbot",
        year: 2026,
        tier: "case study",
        disciplines: ["robotics", "electronics", "mechanical", "software"],
        summary: "a chess-playing robot that moves pieces from under the board",
        description: "designed a chess-playing robot. under-board gantry system, compact 2-layer pcb, and aruco tag pipeline w/ opencv",
        image: "/previews/chessbot.webp",
        alt: "CAD of the chessbot board with its under-board gantry, motors, and electronics enclosure",
        links: [{ label: "github", href: "https://github.com/vuktacic/chessler" }],
    },
    {
        slug: "wind-tunnel",
        title: "wind tunnel",
        year: 2026,
        tier: "short",
        disciplines: ["mechanical", "electronics"],
        summary: "a cardboard wind tunnel built in 48 hours for open sauce",
        description: "built a wind tunnel in 48 hours for open sauce. hacked together blowers and mosfet controllers with a smoke machine",
        image: "/previews/wind-tunnel.webp",
        alt: "Cardboard wind tunnel with an open test section, model airplane, and wired electronics",
        links: [],
    },
    {
        slug: "trebuchet",
        title: "trebuchet",
        year: 2026,
        tier: "short",
        disciplines: ["mechanical"],
        summary: "nine feet tall, built in eight hours in a friend's garage",
        description: "9ft trebuchet built in eight hours. hotboxed ourselves in my friends garage while cutting the wood",
        image: "/previews/trebuchet.webp",
        alt: "Wooden trebuchet under construction in a garage beside the finished build in a park",
        links: [],
    },
    {
        slug: "cuber",
        title: "cuber",
        year: 2025,
        tier: "case study",
        disciplines: ["robotics", "mechanical", "software"],
        summary: "a rubik's cube solver for under $125 that solves in under 20 seconds",
        description: "built a rubik's cube solver under $125. automatic colour detection and solving via kociemba. sub-20 solve time",
        image: "/previews/cuber.webp",
        alt: "Built Cuber robot holding a Rubik's Cube beside its CAD assembly",
        links: [
            { label: "github", href: "https://github.com/vuktacic/cuber" },
            { label: "video", href: "https://www.youtube.com/shorts/K8QNXNZYxWQ" },
        ],
    },
    {
        slug: "bcydc",
        title: "bcydc",
        year: 2025,
        tier: "short",
        disciplines: ["community"],
        summary: "bc's largest high school developer community, 500 members",
        description: "grew the largest high school developer community in bc to 500 members and organized the largest high school hackathons in bc with a local university",
        image: "/previews/bcydc.webp",
        alt: "Scrapyard Vancouver participants gathered together at their hackathon",
        links: [{ label: "website", href: "https://bcydc.ca" }],
    },
];

export function getProject(slug: string) {
    const project = projects.find((entry) => entry.slug === slug);
    if (!project) throw new Error(`Unknown project: ${slug}`);
    return project;
}

export const selected = ["vdar", "vcpu", "shooter", "chessbot", "cuber", "creekside"].map(getProject);

/** Starting sections for a writeup in each tier. */
export const outlines: Record<Tier, string[]> = {
    short: ["the plan", "the build", "what i'd change"],
    "case study": ["motivation", "what i did", "design decisions", "problems & iterations", "outcome"],
    investigation: ["question", "method", "results", "limits & failures"],
};
