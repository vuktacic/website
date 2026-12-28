import { ArrowIcon, ExternalIcon } from "./arrows";
import SmartLink from "./smart-link";

/** Text with the site's slide-and-thicken hover. The last word stays with its icon. */
export default function TextLink({ href, children, className = "", iconSize = 16 }: { href: string; children: string; className?: string; iconSize?: number }) {
    const Icon = href.startsWith("/") || href.startsWith("#") ? ArrowIcon : ExternalIcon;
    const cut = children.lastIndexOf(" ") + 1;

    return (
        <SmartLink href={href} className={`hoverable ${className}`}>
            <span className="lift">{children.slice(0, cut)}</span>
            <span className="whitespace-nowrap">
                <span className="lift">{children.slice(cut)}</span>{" "}
                <span className="nudge inline-block align-[-0.15em]"><Icon size={iconSize} /></span>
            </span>
        </SmartLink>
    );
}
