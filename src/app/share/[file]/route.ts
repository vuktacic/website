import path from "node:path";
import sharp from "sharp";
import { getProject, projects } from "@/content/projects";

type Params = { params: Promise<{ file: string }> };

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
    return projects.map(({ slug }) => ({ file: `${slug}.jpg` }));
}

/** Each project's picture as a JPG in the shape link previews use. Not every app that shows previews reads WebP. */
export async function GET(_request: Request, { params }: Params) {
    const { image } = getProject((await params).file.replace(/\.jpg$/, ""));
    const picture = await sharp(path.join(process.cwd(), "public", image)).resize(1200, 630).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
    return new Response(new Uint8Array(picture), { headers: { "content-type": "image/jpeg" } });
}
