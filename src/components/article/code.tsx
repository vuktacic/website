import { isValidElement, type ReactNode } from "react";
import { codeToHtml } from "shiki";

/** A ``` snippet, coloured when the site is built. */
export default async function Code({ children }: { children?: ReactNode }) {
    if (!isValidElement<{ className?: string; children?: string }>(children)) return <pre>{children}</pre>;

    const { className, children: code = "" } = children.props;
    const html = await codeToHtml(code.trimEnd(), {
        lang: className?.replace("language-", "") ?? "text",
        theme: "vesper",
        colorReplacements: { "#101010": "transparent" },
    });

    return <div className="mt-6 overflow-x-auto bg-zinc-900 p-4 text-[0.8125rem] leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
}
