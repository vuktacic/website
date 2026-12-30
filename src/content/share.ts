import type { Metadata } from "next";

type Share = { title: string; description: string; path: string; image: { url: string; width: number; height: number; alt: string } };

/** What a link to the page looks like when it's shared. */
export function share({ title, description, path, image }: Share): Metadata["openGraph"] {
    return { title, description, url: path, siteName: "Vuk Tacic", images: [image] };
}

/** The site's own title, text and mountain, for pages without a picture of their own. */
export const siteShare = {
    title: "Vuk",
    description: "UBC engineering student",
    path: "/",
    image: { url: "/art/share.png?v=black-tusk", width: 1200, height: 630, alt: "Black Tusk drawn in pink dots" },
};
