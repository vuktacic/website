import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import "katex/dist/katex.min.css";
import { readSections } from "@/content/headings";
import Contents from "./contents";

/** Shows `src/content/writeups/<slug>.mdx`, or nothing if there isn't one. `_example.mdx` there explains the format. */
export default async function Writeup({ slug }: { slug: string }) {
    const file = path.join(process.cwd(), "src/content/writeups", `${slug}.mdx`);
    if (!existsSync(file)) return null;

    const { default: Body } = await import(`@/content/writeups/${slug}.mdx`);

    return (
        <div className="mt-12 grid lg:grid-cols-[13rem_minmax(0,42rem)] lg:gap-x-12">
            <Contents sections={readSections(readFileSync(file, "utf8"))} />
            <div className="min-w-0 text-zinc-300 *:first:mt-0"><Body /></div>
        </div>
    );
}
