"use client";

import grid from "@/content/data/ski/grid.json";
import { accent } from "../tokens";

const inputs = [
    ["A", "Motion"],
    ["B", "Motion + elevation"],
    ["C", "Motion + elevation + slope"],
] as const;
const widths = [16, 32, 64, 128];
const fits = grid.filter(row => row.name.endsWith("_2026"));
const losses = new Map(fits.map(row => [row.name.split("_")[0], row.loss]));
const min = Math.min(...losses.values());
const max = Math.max(...losses.values());

export default function GpsGridSweepFigure() {
    return (
        <div className="text-xs text-zinc-300">
            <div className="mb-2 flex flex-wrap justify-between gap-1">
                <span>Validation loss · lower is better</span>
                <span style={{ color: accent }}>Brighter = lower loss</span>
            </div>
            <table aria-label="First training run for all 36 networks" style={{ width: "100%", tableLayout: "fixed", borderCollapse: "separate", borderSpacing: 2, fontSize: "inherit", margin: 0 }}>
                <thead>
                    <tr>
                        <th scope="col" rowSpan={2} style={{ width: "21%", textAlign: "left", padding: 0 }}>Layers</th>
                        <th scope="colgroup" colSpan={4} style={{ textAlign: "center", padding: 2 }}>Neurons per layer</th>
                    </tr>
                    <tr>
                        {widths.map(w => <th key={w} scope="col" style={{ textAlign: "center", padding: 2 }}>{w}</th>)}
                    </tr>
                </thead>
                {inputs.map(([key, label]) => (
                    <tbody key={key}>
                        <tr><th colSpan={5} scope="rowgroup" style={{ textAlign: "left", padding: "10px 0 3px" }}>{label}</th></tr>
                        {[1, 2, 3].map(depth => (
                            <tr key={depth}>
                                <th scope="row" style={{ textAlign: "left", padding: "0 6px" }}>{depth}</th>
                                {widths.map(w => {
                                    const loss = losses.get(`${key}${depth}x${w}`);
                                    if (loss === undefined) return <td key={w}>—</td>;
                                    const t = (max - loss) / (max - min);
                                    return (
                                        <td key={w} className="tabular-nums" style={{
                                            padding: "7px 0", textAlign: "center",
                                            backgroundColor: `rgb(${24 + 231*t} ${24 + 137*t} ${27 + 146*t})`,
                                            color: t > 0.53 ? "#09090b" : "#fff",
                                            fontWeight: loss === min ? 800 : 400,
                                        }}>
                                            {loss.toFixed(4)}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                ))}
            </table>
        </div>
    );
}
