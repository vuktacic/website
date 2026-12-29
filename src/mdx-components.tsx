import type { MDXComponents } from "mdx/types";
import { Children, isValidElement, type ReactNode } from "react";
import Code from "@/components/article/code";
import Demo from "@/components/article/demo";
import Facts from "@/components/article/facts";
import Figure from "@/components/article/figure";
import Chart from "@/components/charts/chart";
import SmartLink from "@/components/smart-link";
import { headingId } from "@/content/headings";

function textOf(node: ReactNode): string {
    if (Array.isArray(node)) return node.map(textOf).join("");
    if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
    return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

/** Pictures alone in a paragraph drop its `<p>`. Several without a blank line between them sit side by side. */
function Paragraph({ children }: { children?: ReactNode }) {
    const parts = Children.toArray(children).filter((part) => typeof part !== "string" || part.trim());

    if (parts.length && parts.every((part) => isValidElement(part) && part.type === Figure)) {
        return parts.length === 1
            ? <div className="mt-8">{parts}</div>
            : <div data-row className="mt-8 grid grid-flow-col auto-cols-fr items-start gap-3">{parts}</div>;
    }

    return <p className="mt-5 text-pretty leading-relaxed text-zinc-300">{children}</p>;
}

/** How each piece of a writeup looks, and what it can use without importing. */
const components: MDXComponents = {
    h2: ({ children }) => <h2 id={headingId(textOf(children))} className="mt-14 mb-5 scroll-mt-8 text-2xl text-white font-semibold first:mt-0">{children}</h2>,
    h3: ({ children }) => <h3 id={headingId(textOf(children))} className="mt-10 mb-4 scroll-mt-8 text-lg text-white font-semibold">{children}</h3>,
    p: Paragraph,
    a: ({ href = "", children }) => <SmartLink href={href} className="underline underline-offset-2 transition-colors duration-300 hover:text-[#ffa1ad]">{children}</SmartLink>,
    strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
    // Switzer ships without an italic, and the site turns off faked ones everywhere else.
    em: ({ children }) => <em className="italic [font-synthesis:style]">{children}</em>,
    ul: ({ children }) => <ul className="mt-5 list-disc space-y-2 pl-5 leading-relaxed text-zinc-300 marker:text-zinc-500">{children}</ul>,
    ol: ({ children }) => <ol className="mt-5 list-decimal space-y-2 pl-5 leading-relaxed text-zinc-300 marker:text-zinc-500">{children}</ol>,
    blockquote: ({ children }) => <blockquote className="mt-6 border-l-2 border-zinc-700 pl-5">{children}</blockquote>,
    code: ({ children }) => <code className="bg-zinc-900 px-1 py-0.5 text-[0.875em]">{children}</code>,
    pre: Code,
    img: Figure,
    table: ({ children }) => <div className="mt-6 overflow-x-auto"><table className="w-full text-left text-sm text-zinc-300">{children}</table></div>,
    th: ({ children, style }) => <th style={style} className="border-b border-zinc-700 py-2 pr-6 last:pr-0 font-semibold text-white">{children}</th>,
    td: ({ children, style }) => <td style={style} className="border-b border-zinc-800 py-2 pr-6 last:pr-0 tabular-nums">{children}</td>,
    Chart,
    Demo,
    Facts,
};

export function useMDXComponents(): MDXComponents {
    return components;
}
