/** `<Facts role="..." team="..." />` at the top of a writeup. Takes any labels. */
export default function Facts(facts: Record<string, string>) {
    return (
        <dl className="mt-5 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
            {Object.entries(facts).map(([label, value]) => <div key={label}><dt className="text-zinc-500">{label}</dt><dd className="mt-0.5 text-zinc-300">{value}</dd></div>)}
        </dl>
    );
}
