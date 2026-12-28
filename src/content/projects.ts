export const disciplines = ["robotics", "electronics", "mechanical", "software", "machine learning", "community"] as const;
export type Discipline = (typeof disciplines)[number];

/** Planned depth of each writeup. A note for later, nothing on the site uses it yet. */
export type Tier = "short" | "case study" | "investigation";

export type ProjectLink = { label: string; href: string };

export type Project = {
    slug: string;
    title: string;
    year: number;
    disciplines: Discipline[];
    /** Vuk's own words. Do not reword. */
    description: string;
    image: string;
    alt: string;
    video?: string;
    links: ProjectLink[];
    tier: Tier;
};

export const projects: Project[] = [
    {
        slug: "vcpu",
        title: "vcpu",
        year: 2026,
        tier: "case study",
        disciplines: ["electronics", "software"],
        description: "designed an 8-bit cpu, currently in fabrication",
        image: "/previews/vcpu.webp",
        alt: "3D view of the vcpu chip layout with its wires lit up",
        links: [
            { label: "simulator", href: "https://cpu.vuktacic.com" },
            { label: "github", href: "https://github.com/vuktacic/vcpu" },
            { label: "post", href: "https://x.com/vuktacic/status/2136548967819399526" },
        ],
    },
    {
        slug: "vdar",
        title: "vdar",
        year: 2026,
        tier: "investigation",
        disciplines: ["electronics", "mechanical", "software"],
        description: "built a 3d lidar scanner & presented it to the head of NASA",
        image: "/previews/vdar.webp",
        alt: "Completed vdar scanner beside a point cloud it captured",
        links: [
            { label: "github", href: "https://github.com/vuktacic/vdar" },
            { label: "video", href: "https://www.youtube.com/shorts/brxcMjVyBjw" },
        ],
    },
    {
        slug: "shooter",
        title: "shooter and feeder",
        year: 2026,
        tier: "case study",
        disciplines: ["robotics", "mechanical"],
        description: "variable distance shooting via sysid characterization and camera localization",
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
        description: "grew my frc team from 5 to 35 members and took it to #1 in the province",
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
        description: "designed a chess-playing robot",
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
        description: "hacked together a wind tunnel in 48 hours for opensauce",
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
        description: "built a 9ft trebuchet in 8 hours",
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
        description: "built a cube solver for $125",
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
        description: "grew bc's high school tech community",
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
