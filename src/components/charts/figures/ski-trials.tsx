import { accent, quiet } from "../tokens";

const trials = [
    ["Original data, both assists on", 75],
    ["More data, both assists on", 86],
    ["More data, backup only", 81],
    ["More data, skier alone", 19],
] as const;

export default function SkiTrials() {
    return (
        <div className="grid gap-4 text-sm tabular-nums">
            {trials.map(([label, count], i) => {
                const color = i === trials.length - 1 ? accent : quiet;
                return (
                    <div key={label}>
                        <div className="mb-1.5 flex items-baseline justify-between gap-2">
                            <span>{label}</span>
                            <span className="whitespace-nowrap">{count} / 104</span>
                        </div>
                        <div className="h-3 rounded-sm bg-zinc-900">
                            <div className="h-full rounded-sm" style={{ width: `${100 * count / 104}%`, backgroundColor: color }} />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
