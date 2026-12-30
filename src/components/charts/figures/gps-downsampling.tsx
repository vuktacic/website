"use client";

import { useEffect, useRef, useState } from "react";
import { Choice, Controls, Slider } from "../controls";
import { useStill } from "../motion";
import { Sized } from "../plot";
import { accent, surface } from "../tokens";

type Point = [number, number];

// Real 1 Hz validation clips from replay.json (clip/gap 0/7, 2/4, 2/6).
// Translated and rotated in metres so the gap endpoints are level.
// Only the middle sample is hidden. Nearby samples give a lead-in and exit.
const turns: Point[][] = [
    [[-30.05,-18.89], [-21.51,-8.60], [-11.42,0], [0.33,2.70], [11.42,0], [19.47,-7.51], [25.28,-17.61]],
    [[-34.49,14.49], [-25.70,6.65], [-14.68,0], [-0.48,-2.35], [14.68,0], [28.25,7.86], [41.04,15.60]],
    [[-40.82,-14.25], [-26.87,-7.08], [-13.71,0], [-0.51,2.50], [13.71,0], [26.88,0.36], [37.18,6.19]],
];
const arrows: Record<string, Point> = {
    ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,1], ArrowDown: [0,-1],
};

const modes = ["Replay", "Your guess", "Geometry", "Results"] as const;
type Mode = (typeof modes)[number];

export default function GpsDownsamplingFigure() {
    const [mode, setMode] = useState<Mode>("Replay");
    const [index, setIndex] = useState(0);
    return (
        <div className="text-sm text-zinc-300 tabular-nums">
            <Controls>
                <Choice label="Opening figure" options={modes} value={mode} onChange={value => { setMode(value); setIndex(0); }} />
            </Controls>
            <Sized>
                {width => {
                    if (mode === "Replay") return <Replay width={width} />;
                    if (mode === "Geometry") return <Geometry width={width} />;
                    if (mode === "Results") return <Results width={width} />;
                    return <Turn key={index} width={width} index={index}
                        next={() => setIndex((index + 1) % turns.length)} />;
                }}
            </Sized>
        </div>
    );
}

// Play once when visible. Scrubbing takes control of the clock.
function useTimeline(duration: number) {
    const ref = useRef<HTMLDivElement>(null);
    const still = useStill();
    const [manual, setManual] = useState<boolean | null>(null);
    const [progress, setProgress] = useState(0);
    const [visible, setVisible] = useState(false);
    const playing = manual ?? !still;
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
        observer.observe(node);
        return () => observer.disconnect();
    }, []);
    const done = progress >= 1;
    useEffect(() => {
        if (!visible || !playing || done) return;
        let frame = 0;
        let last = performance.now();
        const advance = (now: number) => {
            const step = Math.max(0, Math.min(now - last, 80)) / duration;
            last = now;
            setProgress(p => Math.min(1, p + step));
            frame = requestAnimationFrame(advance);
        };
        frame = requestAnimationFrame(advance);
        return () => cancelAnimationFrame(frame);
    }, [visible, playing, done, duration]);
    const at = still && manual === null ? 1 : progress;
    const control = (
        <button type="button" className="cursor-pointer py-2 text-xs text-pink-300" onClick={() => {
            if (at >= 1) setProgress(0);
            setManual(at >= 1 || !playing);
        }}>{at >= 1 ? "Replay ↻" : playing ? "Pause" : "Play"}</button>
    );
    return { ref, at, control, seek: (n: number) => { setManual(false); setProgress(n); } };
}

// Validation clip 0, recorded fixes interleaved with the original masked
// points. Local metres rotated along the segment, no absolute coordinates.
const track: Point[] = [[0,0],[-9.36,4.97],[-18.38,9.64],[-27.49,14.09],[-37.02,17.92],[-46.69,21.48],[-56.58,25.87],[-66,31.36],[-76.33,37.84],[-87.71,43.02],[-99.97,47.48],[-111.55,52.35],[-122.68,59.02],[-133.32,67.12],[-142.33,76.84],[-145.53,88.46],[-143.29,99.67],[-136.12,108.02],[-126.28,114.25],[-115.26,118.71],[-103.54,122.31],[-91.8,123.76],[-80.3,121.7],[-68.14,119.61],[-55.3,119.38],[-43.02,122.43],[-30.93,128.06],[-19.21,134.69],[-6.79,139.58],[7.11,140.66],[21.36,138.84],[35.28,134.61],[49.03,129.36],[63.36,124.74],[77.89,122.58],[93.02,123.95],[108.75,127.97],[125.65,132.8],[142.73,134.62],[160.11,132.36],[176.86,128.29],[193.55,123.16],[211.3,119.34],[229.9,117.95],[248.99,118.67],[267.63,117.46],[285.77,113.38],[302.7,107.29],[318.78,102.24],[334.21,101.11],[349.22,102.52],[362.82,103.06],[374.34,99.73],[385.72,94.55],[396.99,90.28],[409.19,86.79],[421.37,84.57],[433.82,82.58],[446.57,79.1],[459.54,73.22],[471.32,65.2],[483.1,56.6],[496.46,52.05],[511.08,53.71],[525.09,58.91],[538.93,59.49],[552.32,54.1],[563.82,44.85],[576.03,36.75],[590.92,33.59],[607.25,33.06],[622.44,28.86],[634.71,19.23],[646.14,8.48],[661.24,3.05],[676.73,2.4],[690.42,-0.3],[700.79,-7.75],[708.05,-17.47],[715.48,-27.05],[724.7,-34.44],[734.89,-39.74],[746.71,-44.12],[759.93,-46.49],[775.4,-44.85],[789.57,-36.93],[804.15,-28.82],[820.46,-26.19],[835.63,-29.69],[850.17,-35.01],[866.53,-36.37],[882.92,-32.82],[898.25,-24.96],[913.32,-17.45],[930.18,-14.37],[947.51,-16.23],[964.51,-19.38],[982.15,-19.26],[997.94,-13.75],[1010.35,-5.7],[1022.85,-0.46],[1036.29,-2.21],[1048.48,-5],[1059.34,-3.83],[1069.77,0]];
const smooth = (n: number) => {
    const t = Math.min(1, Math.max(0, n));
    return t*t*(3 - 2*t);
};

function Replay({ width }: { width: number }) {
    const { ref, at, control, seek } = useTimeline(8500);
    const height = width < 500 ? 280 : 340;
    const zoom = smooth((at - 0.31) / 0.4);
    const reveal = smooth((at - 0.78) / 0.14);
    const scale = ((width - 32) / 1215) ** (1 - zoom) * (Math.min(width / 45, height / 43)) ** zoom;
    const angle = -zoom * Math.atan2(track[16][1]-track[14][1], track[16][0]-track[14][0]);
    const cx = 463 * (1-zoom) - 142.81 * zoom;
    const cy = 51 * (1-zoom) + 88.255 * zoom;
    const map = ([a,b]: Point): Point => [
        width/2 + scale*((a-cx)*Math.cos(angle) - (b-cy)*Math.sin(angle)),
        height/2 - scale*((a-cx)*Math.sin(angle) + (b-cy)*Math.cos(angle)),
    ];
    const pixels = track.map(map);
    const [left, target, right] = pixels.slice(14,17);
    const trace = pixels.map(p => p.join(",")).join(" ");
    const gap = [left,target,right].map(p => p.join(",")).join(" ");
    const step = 10 ** Math.ceil(Math.log10(16/scale));
    const [sx,sy] = pixels[0];
    const [ex,ey] = pixels[104];
    return (
        <div ref={ref}>
            <div className="flex items-center justify-between">
                <span>{at < .4 ? "104 seconds of skiing" : at < .78 ? "One missing second" : "2.7 m off the straight line"}</span>
                {control}
            </div>
            <svg width={width} height={height} role="img" aria-label="Recorded ski track zooming into a turn. The point at 15 seconds is 2.7 metres from the straight-line estimate.">
                <defs>
                    <pattern id="ski-replay-grid" width={step*scale} height={step*scale} patternUnits="userSpaceOnUse" x={width/2} y={height/2}>
                        <path d={`M0 ${step*scale}V0H${step*scale}`} stroke="#27272a" fill="none" />
                    </pattern>
                </defs>
                <rect width={width} height={height} fill="url(#ski-replay-grid)" />
                <polyline points={trace} fill="none" stroke="#52525b" strokeWidth={2} opacity={1-zoom} />
                <polyline points={trace} pathLength={1} strokeDasharray={`${Math.min(1,at/.3)} 1`} fill="none" stroke={accent} strokeWidth={2.5} opacity={1-zoom}/>
                <g fontSize={12} fill="#e4e4e7" opacity={1-zoom}>
                    <text x={sx} y={sy+20}>0 s</text>
                    <text x={ex} y={ey+20} textAnchor="end">104 s</text>
                    <circle cx={target[0]} cy={target[1]} r={8} stroke={accent} fill="none"/>
                </g>
                <g opacity={zoom} fill="#fafafa" fontSize={12} textAnchor="middle">
                    {[pixels.slice(0,15), pixels.slice(16)].map((ps,i) =>
                        <polyline key={i} points={ps.map(p => p.join(",")).join(" ")} stroke="#d4d4d8" strokeWidth={2} fill="none" />)}
                    <line x1={left[0]} y1={left[1]} x2={right[0]} y2={right[1]} stroke="#a1a1aa" strokeDasharray="5 5"/>
                    {pixels.slice(11,20).map(([x,y],i) => i !== 4 && <circle key={i} cx={x} cy={y} r={4}/>)}
                    <text x={left[0]} y={left[1]-15}>14 s</text>
                    <text x={right[0]} y={right[1]-15}>16 s</text>
                    <g opacity={reveal}>
                        <polyline points={gap} fill="none" stroke={accent} strokeWidth={2.5} />
                        <circle cx={target[0]} cy={target[1]} r={5} fill={accent} />
                        <text x={target[0]} y={target[1]-18} fill={accent}>GPS · 15 s</text>
                        <circle cx={width/2} cy={height/2} r={4} fill={surface} stroke="white"/>
                        <text x={width/2} y={height/2+24}>Estimate</text>
                    </g>
                </g>
                <path d={`M14 ${height-24}v4h${scale*step}v-4`} stroke="#a1a1aa" fill="none" />
                <text x={14} y={height-5} fill="#a1a1aa" fontSize={11}>{step} m</text>
            </svg>
            <Slider label="Replay" min={0} max={100} step={1} value={Math.round(at*100)} onChange={n => seek(n/100)} format={n => n+"%"} />
        </div>
    );
}
function Turn({ width, index, next }: { width: number; index: number; next: () => void }) {
    const [guess, setGuess] = useState<Point | null>(null);
    const [shown, setShown] = useState(false);
    const points = turns[(index + 1) % turns.length];
    const [tx, ty] = points[3];
    const half = points[4][0];
    const scale = Math.min((width - 24) / (half * 3.7), 15);
    const h = Math.round(114 + scale * 20);
    const x = (v: number) => width / 2 + v * scale;
    const y = (v: number) => h / 2 - v * scale;
    const place = (a: number, b: number) => {
        if (!shown) setGuess([Math.max(-half, Math.min(half, a)), Math.max(-11, Math.min(11, b))]);
    };
    const [gx, gy] = guess ?? [0,0];
    const error = Math.hypot(gx-tx, gy-ty);
    const line = Math.hypot(tx, ty);
    const path = (ps: Point[]) => ps.map(([a,b]) => x(a) + "," + y(b)).join(" ");
    return (
        <div className="text-sm text-zinc-300 tabular-nums">
            <div className="flex items-center justify-between gap-2">
                <span>{shown ? "Where my phone put me" : "Where was I at 1 second?"}</span>
                <span className="text-xs text-zinc-400">{index + 1} / {turns.length}</span>
            </div>
            <svg width={width} height={h} role="group" tabIndex={shown ? -1 : 0}
                aria-label="Missing GPS point. Click to place a guess or use arrow keys to adjust it by half a metre. Press Enter to reveal."
                className="my-2 rounded focus-visible:outline focus-visible:outline-pink-300"
                style={{ cursor: shown ? "default" : "crosshair" }}
                onKeyDown={e => {
                    if (shown) return;
                    if (e.key === "Enter") { e.preventDefault(); setShown(true); return; }
                    const delta = arrows[e.key];
                    if (delta) { e.preventDefault(); place(gx + delta[0]/2, gy + delta[1]/2); }
                }}
                onClick={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    place((e.clientX-rect.left-width/2)/scale, (h/2-e.clientY+rect.top)/scale);
                }}>
                <defs>
                    <pattern id="gps-turn-grid" width={scale*5} height={scale*5} patternUnits="userSpaceOnUse" x={x(0)} y={y(0)}>
                        <path d={`M0 ${scale*5}V0H${scale*5}`} fill="none" stroke="#27272a" />
                    </pattern>
                </defs>
                <rect width={width} height={h} fill="url(#gps-turn-grid)" />
                <line x1={x(-half)} x2={x(half)} y1={y(0)} y2={y(0)} stroke="#a1a1aa" strokeDasharray="4 5" />
                {[points.slice(0,3), points.slice(4)].map((ps,i) => (
                    <g key={i}>
                        <polyline points={path(ps)} fill="none" stroke="#e4e4e7" strokeWidth={2} />
                        {ps.map(([a,b]) => <circle key={a} cx={x(a)} cy={y(b)} r={b===0 ? 5 : 3} fill="white" />)}
                        <text x={x(i ? half : -half)} y={y(0)+(ty>0 ? -15 : 24)} fill="#fafafa" fontSize={13} textAnchor="middle">{i*2} s</text>
                    </g>
                ))}
                {guess && <polyline points={path([points[2],guess,points[4]])} fill="none" stroke="#7dd3fc" strokeWidth={1.5} strokeDasharray="5 3" />}
                {shown && <g>
                    <polyline points={path(points.slice(2,5))} fill="none" stroke={accent} strokeWidth={2.5} />
                    <circle cx={x(tx)} cy={y(ty)} r={5} fill={accent} />
                    <text x={x(tx)} y={y(ty)+(ty>0 ? -16 : 24)} fill={accent} fontSize={13} textAnchor="middle" stroke={surface} strokeWidth={4} paintOrder="stroke">GPS · 1 s</text>
                </g>}
                {guess && <circle cx={x(gx)} cy={y(gy)} r={8} stroke="#7dd3fc" strokeWidth={2} fill="none" />}
                <path d={`M${x(-2.5)} ${h-21}v4h${5*scale}v-4`} fill="none" stroke="#a1a1aa" />
                <text x={x(0)} textAnchor="middle" y={h-4} fill="#a1a1aa" fontSize={11}>5 m</text>
            </svg>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div aria-live="polite" className="flex flex-wrap gap-x-4 gap-y-1">
                    {shown ? <>
                        {guess && <span style={{color:"#7dd3fc"}}>Your error {error.toFixed(1)} m</span>}
                        <span>Straight line {line.toFixed(1)} m off</span>
                    </> : <span>{guess ? "Tap again to adjust." : "Tap the gap to place your guess."}</span>}
                </div>
                <button type="button" onClick={shown ? next : () => setShown(true)}
                    className="cursor-pointer border-b border-pink-300 py-2 text-pink-300">
                    {shown ? (index === turns.length - 1 ? "Start over" : "Next turn →") : "Reveal GPS"}
                </button>
            </div>
        </div>
    );
}

function Geometry({ width }: { width: number }) {
    const [degrees, setDegrees] = useState(90);
    const half = degrees * Math.PI / 360;
    // Constant 15 m/s for two seconds along a circular arc.
    const radius = 15 / half;
    const offset = radius * (1 - Math.cos(half));
    const scale = (width-60)/30;
    const cx = width/2;
    const cy = 54 + scale*offset;
    const edge = radius*Math.sin(half)*scale;
    const height = Math.ceil(60 + scale*9.6 + 56);
    return (
        <>
            <div className="flex flex-wrap justify-between gap-2">
                <span>Two seconds at 15 m/s</span>
                <span style={{ color: accent }}>{offset.toFixed(1)} m error</span>
            </div>
            <svg width={width} height={height} role="img" aria-label="A circular turn compared to the straight line between two observations.">
                <line x1={cx-edge} x2={cx+edge} y1={cy} y2={cy} stroke="#a1a1aa" strokeDasharray="5 4" />
                <path d={`M${cx-edge} ${cy} A${radius*scale} ${radius*scale} 0 0 1 ${cx+edge} ${cy}`} fill="none" stroke={accent} strokeWidth={2.5} />
                <line x1={cx} y1={54} x2={cx} y2={cy} stroke={accent} />
                <g fill="#fafafa" fontSize={12} textAnchor="middle">
                    {[-1,1].map(side => <g key={side}>
                        <circle cx={cx+side*edge} cy={cy} r={4}/>
                        <text x={cx+side*edge} y={cy+22}>{side+1} s</text>
                    </g>)}
                    <circle cx={cx} cy={cy} r={4} stroke="white" fill={surface}/>
                    <circle cx={cx} cy={54} r={5} fill={accent}/>
                    <text x={cx} y={36} fill={accent}>Actual turn · 1 s</text>
                    <text x={cx} y={cy+42}>Straight-line estimate</text>
                </g>
            </svg>
            <Slider label="Turn angle" min={5} max={180} step={1} value={degrees} onChange={setDegrees} format={n => n+"°"} />
            <p className="mt-3 text-xs text-zinc-400">An idealized circular turn. Tighten it to see how much of the corner gets cut.</p>
        </>
    );
}

const metrics = [
    ["Heading", 2.700, 1.805, "°"],
    ["Velocity", 0.824, 0.591, " m/s"],
    ["Position", 0.174, 0.282, " m"],
] as const;

function Results({ width }: { width: number }) {
    const { ref, at, control } = useTimeline(5300);
    // Clip 0, gap 7. Show the final metre around the omitted point.
    // The clip includes the first direct model, not the deployed Gaussian.
    const x = width/2;
    const y = 66;
    const dots = [
        { name: "Phone", dx: 0, dy: 0, color: "#fafafa" },
        { name: "Cubic", dx: -0.051, dy: -0.487, color: "#a1a1aa" },
        { name: "Early network", dx: 0.092, dy: 0.125, color: accent },
    ];
    return (
        <div ref={ref}>
            <div className="flex items-center justify-between">
                <span>Which method got closer?</span>{control}
            </div>
            <svg width={width} height={162} role="img" aria-label="One hidden GPS point. Cubic interpolation missed by 49 centimetres and an early network by 16 centimetres.">
                {[.25,.5].map(r => <circle key={r} cx={x} cy={y} r={r*120} stroke="#3f3f46" fill="none" strokeDasharray="3 3"/>)}
                {dots.map(({name, dx, dy, color},i) => {
                    const px = x + 120*dx;
                    const py = y - 120*dy;
                    const side = i === 2 ? 1 : -1;
                    const labelY = i === 2 ? py-17 : py;
                    const labelX = x + side * 37;
                    return (
                        <g key={name} opacity={i === 0 ? 1 : smooth((at - i*.13)*9)} fill={color} fontSize={12}>
                            {i > 0 && <line x1={x} y1={y} x2={px} y2={py} stroke={color} />}
                            <circle cx={px} cy={py} r={4.5} />
                            <path d={`M${px} ${py} L${labelX-side*6} ${labelY}`} stroke={color} fill="none" />
                            <text x={labelX} y={labelY+4} textAnchor={side === 1 ? "start" : "end"}>
                                {name}
                                {i > 0 && <tspan x={labelX} dy={16}>{Math.round(100*Math.hypot(dx,dy))} cm off</tspan>}
                            </text>
                        </g>
                    );
                })}
            </svg>
            <p className="text-xs text-zinc-400">That was one turn. Here’s how the final model did across three test days.</p>
            {metrics.map(([name, baseline, network, unit],i) => (
                <div key={name} className="my-5">
                    <div className="mb-2 flex justify-between gap-2">
                        <span>{name} error</span>
                        <span className="text-xs text-zinc-400">{Math.abs(Math.round(100*(network/baseline-1)))}% {network < baseline ? "lower" : "higher"} with ML</span>
                    </div>
                    {[baseline, network].map((value,j) => (
                        <div key={j} className="flex items-center gap-2 py-1 text-xs">
                            <span style={{width: 80}}>{j ? "Network" : "Interpolation"}</span>
                            <div className="flex-1 bg-zinc-900">
                                <div style={{height: 7, backgroundColor: j ? accent : "#a1a1aa",
                                    width: (100*value/Math.max(baseline,network)*smooth(at*6.2-2.5-i-j*.55))+"%"}} />
                            </div>
                            <span style={{width: 74, textAlign: "right"}}>{value.toFixed(3)}{unit}</span>
                        </div>
                    ))}
                </div>
            ))}
            <p className="text-xs text-zinc-400">Median error. Shorter bars win within each pair.</p>
        </div>
    );
}
