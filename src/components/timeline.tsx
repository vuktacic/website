import { timelineEntries, type TimelineLine } from "@/content/timeline";
import { ArrowIcon, ExternalIcon } from "./arrows";
import SmartLink from "./smart-link";

function LineIcon({ line }: { line: TimelineLine }) {
    if (!line.icon) return null;
    return <img src={line.icon} alt={line.iconAlt ?? ""} width={line.iconWidth ?? 20} height={line.iconHeight ?? 20} className="wiggle inline-block" />;
}

function Line({ line }: { line: TimelineLine }) {
    const href = line.project ? `/projects/${line.project}` : line.href;

    if (!href) {
        return <span className="flex items-center gap-3">{line.text}<LineIcon line={line} /></span>;
    }

    const cut = line.text.lastIndexOf(" ") + 1;
    const Arrow = line.project ? ArrowIcon : ExternalIcon;

    return (
        <SmartLink href={href} className="hoverable break-words">
            <span className="lift">{line.text.slice(0, cut)}</span>
            <span className="whitespace-nowrap">
                <span className="lift">{line.text.slice(cut)}</span>{" "}
                <span className="nudge inline-flex items-center gap-2 align-[-0.2em]"><LineIcon line={line} /><Arrow /></span>
            </span>
        </SmartLink>
    );
}

export default function Timeline() {
    return (
        <ol className="space-y-10">
            {timelineEntries.map((entry) => (
                <li key={entry.year} className="grid gap-x-8 gap-y-2 sm:grid-cols-[4rem_minmax(0,1fr)]">
                    <time dateTime={entry.year.toString()} className="leading-7 text-zinc-500 sm:sticky sm:top-6 sm:self-start">{entry.year}</time>
                    <ul className="space-y-1 text-zinc-300">
                        {entry.lines.map((line) => <li key={line.text} className="min-h-7 leading-7"><Line line={line} /></li>)}
                    </ul>
                </li>
            ))}
        </ol>
    );
}
