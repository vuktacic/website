import Link from "next/link";
import type { ReactNode } from "react";

type SmartLinkProps = { href: string; className?: string; label?: string; hidden?: boolean; children: ReactNode };

/** Site links stay in the tab. Everything else opens a new one. */
export default function SmartLink({ href, className = "", label, hidden = false, children }: SmartLinkProps) {
    const classes = `${className} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-300`;

    const hiding = hidden ? { "aria-hidden": true, tabIndex: -1 } : {};

    if (href.startsWith("/") || href.startsWith("#")) {
        return <Link href={href} {...hiding} aria-label={label} className={classes}>{children}</Link>;
    }

    return (
        <a href={href} {...hiding} target="_blank" rel="noopener noreferrer" aria-label={label} className={classes}>
            {children}
        </a>
    );
}
