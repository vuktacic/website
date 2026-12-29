import { isValidElement, type ReactNode } from "react";
import { codeToHtml } from "shiki";

/** A ``` snippet, coloured when the site is built. */
export default async function Code({ children }: { children?: ReactNode }) {
    if (!isValidElement<{ className?: string; children?: string }>(children)) return <pre>{children}</pre>;

    const { className, children: code = "" } = children.props;
    const html = await codeToHtml(code.trimEnd(), {
        lang: className?.replace("language-", "") ?? "text",
        theme: "vesper",
        // No background of its own, and comments bright enough to read.
        colorReplacements: { "#101010": "transparent", "#8b8b8b94": "#8b8b8b" },
    });

    return <div className="mt-6 overflow-x-auto bg-zinc-900 p-4 text-[0.8125rem] leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
}
