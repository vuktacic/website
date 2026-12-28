export type TimelineEntry = {
    year: number;
    lines: TimelineLine[];
};

export type TimelineLine = {
    text: string;
    icon?: string;
    iconAlt?: string;
    iconWidth?: number;
    iconHeight?: number;
    href?: string;
    label?: string;
    /** Slug of a writeup on this site. Takes priority over href. */
    project?: string;
};

export const timelineEntries: TimelineEntry[] = [
    {
        year: 2026,
        lines: [
            { text: 'building autonomous vtol aircraft', href: 'https://ubcaerodesign.com', label: 'UBC Aerodesign' },
            { text: 'designed a chess-playing robot', href: 'https://github.com/vuktacic/chessler', label: 'Chess bot' },
            { text: "showcased my lidar scanner to the head of NASA", href: "https://lnkd.in/p/gn3x2Xsn", label: "Jared Isaacman", icon: "/icons/nasa.svg", iconAlt: "NASA", iconWidth: 25, iconHeight: 25 },
            { text: 'demoed my projects at opensauce', icon: '/icons/open-sauce.png', iconAlt: 'Open Sauce', iconWidth: 15, iconHeight: 20, href: 'https://opensauce.com/', label: 'Open Sauce' },
            { text: 'built a wind tunnel in 48 hours' },
            { text: 'won hack club nexus', href: 'https://nexus.hackclub.com/', label: 'Hack Club Nexus', icon: '/icons/nexus.png', iconAlt: 'Hack Club Nexus' },
            { text: 'got into waterloo & got full-rides from ubc & uoft', href: 'https://lnkd.in/p/gSM2v9Qc', label: 'linkedin larp announcement' },
            { text: 'organized my city\'s largest talent show' },
            { text: 'built a lidar scanner for $100', project: 'vdar', href: 'https://github.com/vuktacic/vdar', label: 'Lidar Scanner' },
            { text: 'built a 9ft trebuchet in 2 days' },
            { text: 'led my frc team to #1 in bc' },
            // { text: "Examplegfdsgfds", icon: "/icons/bcydc.svg", href: "https://google.com", label: "Example link" },
        ],
    },
    {
        year: 2025,
        lines: [
            { text: 'lead organizer for bc\'s largest hs hackathon x3 (120ppl)', href: 'https://daydream.bcydc.ca/', label: 'Daydream Vancouver', icon: '/icons/daydream.png', iconAlt: 'Daydream Vancouver' },
            { text: 'represented 27,000 students on my city\'s student council' },
            { text: 'undercity (hardware hackathon) finalist at github', href: 'https://undercity.hackclub.com/', label: 'Undercity', icon: '/icons/undercity.svg', iconAlt: 'Undercity' },
            { text: 'built a <20s cube solver for $100', project: 'cuber', href: 'https://github.com/vuktacic/cuber', label: 'Cube Solver' },
            { text: 'lead organizer for bc\'s largest hs hackathon x2 (80ppl)', href: 'https://scrapyard.hackclub.com/vancouver/', label: 'Scrapyard Vancouver', icon: '/icons/scrapyard.png', iconAlt: 'Scrapyard Vancouver' },
            { text: 'led my frc team to #2 in bc' },
            { text: 'worked a winter at cypress mountain', href: 'https://www.cypressmountain.com/', label: 'Cypress Mountain' },
        ],
    },
    {
        year: 2024,
        lines: [
            { text: 'organizer for bc\'s largest hs hackathon (50ppl)', href: 'https://yvrhacks.bcydc.ca/', label: 'yvrHacks', icon: '/icons/yvrhacks.png', iconAlt: 'yvrHacks' },
            { text: 'discovered mountain biking' },
            { text: 'interned at translink', href: 'https://www.translink.ca/', label: 'Translink', icon: '/icons/translink.png', iconAlt: 'TransLink' },
        ],
    },
    {
        year: 2023,
        lines: [
            { text: 'did a lot of volunteering at my school' },
            { text: 'started leading my frc team @ 14 w/ no experience' },
            { text: 'got invited to tour yvr airport' },
            { text: '3d printed a scale replica of vancouver' },
        ],
    },
];
