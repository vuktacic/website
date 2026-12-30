/** Planned depth of each writeup. A note for later, nothing on the site uses it yet. */
export type Tier = "short" | "case study" | "investigation";

export type ProjectLink = { label: string; href: string };

export type Project = {
    slug: string;
    title: string;
    year: number;
    /** One line for the project list. Vuk's own words. Do not reword. */
    card: string;
    /** Full text for the project page. Vuk's own words. Do not reword. */
    description: string;
    /** Links the end of the description. `label` must match its last words. */
    descriptionLink?: ProjectLink;
    image: string;
    alt: string;
    video?: string;
    links: ProjectLink[];
    tier: Tier;
};

export const projects: Project[] = [
    {
        slug: "ski",
        title: "autonomous virtual skier",
        year: 2026,
        tier: "case study",
        card: "trained a reinforcement learning agent to ski down Cypress Mountain",
        description: "I rebuilt Cypress Mountain in MuJoCo using airborne LiDAR, then trained a virtual skier to imitate my GPS tracks and improve through reinforcement learning.",
        image: "/previews/ski.webp",
        alt: "Autonomous virtual skier carving down Black Mountain at Cypress in golden-hour lighting",
        links: [
            { label: "github", href: "https://github.com/vuktacic/ski" },
            { label: "gps study", href: "/projects/ski-gps" },
        ],
    },
    {
        slug: "ski-gps",
        title: "ski gps reconstruction",
        year: 2026,
        tier: "investigation",
        card: "temporal super-resolution model for skiing trajectories",
        description: "Trained a temporal super-resolution model to reconstruct sparse GPS trajectories across 20 days of skiing. Increased available training data from 5 to 12.6 hours.",
        image: "/previews/ski-gps.webp",
        alt: "2-second ski GPS gap showing observed fixes, reconstructed velocity vector, and uncertainty ellipse",
        links: [
            { label: "github", href: "https://github.com/vuktacic/ski" },
            { label: "skier writeup", href: "/projects/ski" },
        ],
    },
    {
        slug: "vcpu",
        title: "vcpu",
        year: 2026,
        tier: "case study",
        card: "designed an 8-bit cpu, currently in fabrication",
        description: "designed an 8-bit cpu. it's being fabricated as part of a shuttle sponsored by DeepAI. 30k views on X",
        descriptionLink: { label: "30k views on X", href: "https://x.com/vuktacic/status/2136548967819399526" },
        image: "/previews/vcpu.webp",
        alt: "3D view of the vcpu chip layout with its wires lit up",
        links: [
            { label: "simulator", href: "https://cpu.vuktacic.com" },
            { label: "github", href: "https://github.com/vuktacic/vcpu" },
        ],
    },
    {
        slug: "vdar",
        title: "vdar",
        year: 2026,
        tier: "investigation",
        card: "built a 3d lidar scanner & presented it to the head of NASA",
        description: "built a low-cost 3d lidar scanner from scratch. custom mechanisms, circuit board + point cloud visualizer. presented to jared isaacman, head of NASA. 170k combined views",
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
        card: "variable distance shooting via sysid characterization and camera localization",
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
        card: "grew my frc team from 5 to 35 members and took it to #1 in the province",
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
        card: "designed a chess-playing robot",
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
        card: "hacked together a wind tunnel in 48 hours for opensauce",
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
        card: "built a 9ft trebuchet in 8 hours",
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
        card: "built a cube solver for $125",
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
        card: "grew bc's high school tech community",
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
