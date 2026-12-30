"use client";

import { useEffect, useRef, useState } from "react";
import { Choice, Controls, Slider } from "../controls";
import { useStill } from "../motion";
import { Sized } from "../plot";
import { accent, surface } from "../tokens";

type Point = [number, number];

const modes = ["Zoom", "Follow", "Speed", "Recovery"] as const;
type Mode = (typeof modes)[number];

export default function GpsDownsamplingFigure() {
    const [mode, setMode] = useState<Mode>("Zoom");
    return (
        <div className="text-sm text-zinc-300 tabular-nums">
            <Controls>
                <Choice label="Replay view" options={modes} value={mode} onChange={setMode} />
            </Controls>
            <Sized>
                {width => mode === "Zoom" ? <Replay width={width} /> :
                    <Detail key={mode} width={width} mode={mode} />}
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
const blue = "#7dd3fc";
const grey = "#a1a1aa";
const stroke = (points: Point[]) => points.map(p => p.join(",")).join(" ");
function between(a: Point, b: Point, t: number): Point {
    return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
}

type Frame = { width: number; height: number; at: number };
const views = {
    Follow: { name: "One second vs. two seconds", draw: Follow, duration: 10500 },
    Speed: { name: "Speed through the turn", draw: Speed, duration: 8200 },
    Recovery: { name: "Filling in the missing second", draw: Recovery, duration: 9000 },
};

function Detail({ width, mode }: { width: number; mode: keyof typeof views }) {
    const { name, draw: Draw, duration } = views[mode];
    const { ref, at, control, seek } = useTimeline(duration);
    const height = width < 500 ? 280 : 340;
    return (
        <div ref={ref}>
            <div className="flex items-center justify-between gap-2">
                <span>{name}</span>
                {control}
            </div>
            <Draw at={at} width={width} height={height} />
            <Slider label="Replay" min={0} max={100} step={1} value={Math.round(at*100)}
                onChange={n => seek(n/100)} format={n => n+"%"} />
        </div>
    );
}

// Rotate the 14–16 s chord onto the x-axis. This keeps the same scale
// in both directions, including while the camera moves.
const origin = between(track[14], track[16], .5);
const theta = Math.atan2(track[16][1]-track[14][1],track[16][0]-track[14][0]);
const local = track.map(([x,y]): Point => [
    (x-origin[0])*Math.cos(theta)+(y-origin[1])*Math.sin(theta),
    (y-origin[1])*Math.cos(theta)-(x-origin[0])*Math.sin(theta),
]);

function Follow({ at, width, height }: Frame) {
    // Ease into the apex and pause on the missing fix, then pull back.
    const t = 8 + 7 * (1 - (1-Math.min(at/.82,1))**1.5);
    const n = Math.floor(t);
    const actual = between(local[n], local[n+1], t-n);
    const i = n - n%2;
    const estimate = between(local[i], local[i+2], (t-i)/2);
    const distance = Math.hypot(estimate[0]-actual[0],estimate[1]-actual[1]);
    const end = smooth((at-.84)/.16);
    const scale = Math.min(width/(39+22*end), (height-80)/29);
    const center = between(actual, [0,-5], end);
    const map = ([x,y]: Point): Point => [
        width/2+(x-center[0])*scale, height*.46-(y-center[1])*scale,
    ];
    const points = local.slice(4,23).map(map);
    const [ax,ay] = map(actual);
    const [ex,ey] = map(estimate);
    return (
        <svg width={width} height={height} role="img" aria-label="Following the one-second GPS track and a straight line through every other point. At 15 seconds the two paths are 2.7 metres apart.">
            <defs>
                <clipPath id="follow-window"><rect y={34} width={width} height={height-86} /></clipPath>
            </defs>
            <g fontSize={12}>
                <text x={2} y={21} fill={accent}>● 1 s GPS</text>
                <text x={85} y={21} fill={blue}>○ 2 s estimate</text>
                <text x={width-2} y={21} fill="white" textAnchor="end">{t.toFixed(1)} s</text>
            </g>
            <g clipPath="url(#follow-window)">
                <polyline points={stroke(points)} fill="none" stroke={accent} strokeWidth={2.3}/>
                <polyline points={stroke(points.filter((_,j) => j%2 === 0))} fill="none" stroke={blue} strokeDasharray="5 4" strokeWidth={1.6}/>
                {points.map(([x,y],j) => <circle key={j} cx={x} cy={y} r={j%2 ? 3 : 4} fill={j%2 ? accent : "white"}/>)}
                <line x1={ax} y1={ay} x2={ex} y2={ey} stroke="white" />
                <circle cx={ax} cy={ay} r={13} fill={accent} opacity={.16}/>
                <circle cx={ax} cy={ay} r={5} fill={accent}/>
                <circle cx={ex} cy={ey} r={7} stroke={blue} fill="none" strokeWidth={2}/>
            </g>
            <text x={width/2} y={height-18} textAnchor="middle" fill="#eee" fontSize={14}>{distance.toFixed(1)} m apart</text>
        </svg>
    );
}

// Measured velocities from validation clip 0. Hold out 15 s between
// 13 s and 17 s to isolate the effect of vector averaging.
const velocities: Point[] = [[13.12583,-2.52764],[7.57228,-8.49894],[-3.35212,-10.01842]];
const average = between(velocities[0], velocities[2], .5);

function Speed({ at, width, height }: Frame) {
    const x = width/2;
    const y = height*.44;
    const scale = Math.min((width-86)/27, (height-102)/26);
    const map = ([a,b]: Point): Point => [x+a*scale, y-b*scale];
    const a = map(velocities[0]), b = map(velocities[2]);
    const actual = map(velocities[1]), avg = map(average);
    const shown = smooth((at-.58)/.23);
    const rays = [
        { to:a, col:grey, f:smooth(at/.16), label:"13 s", dy:-12 },
        { to:b, col:grey, f:smooth((at-.14)/.16), label:"17 s", dy:19 },
        { to:avg, col:blue, f:smooth((at-.32)/.2), label:"", dy:0 },
        { to:actual, col:accent, f:shown, label:"15 s", dy:21 },
    ];
    return (
        <svg width={width} height={height} role="img" aria-label="Averaging the recorded velocity vectors at 13 and 17 seconds gives 8.0 metres per second. GPS recorded 11.4 metres per second at 15 seconds.">
            <g fill="none" stroke="#303036">
                {[5,10,15].map(r => <circle key={r} cx={x} cy={y} r={r*scale}/>)}
                <path d={`M${x-15*scale} ${y}h${30*scale} M${x} ${y-15*scale}v${30*scale}`} />
            </g>
            <text x={x} y={24} textAnchor="middle" fill="#d4d4d8" fontSize={12}>
                {at<.32 ? "Two recorded velocities" : at<.58 ? "Average the arrows" : "The average underestimated my speed"}
            </text>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={grey} strokeDasharray="4 4" opacity={rays[2].f}/>
            {rays.map(({to,col,f,label,dy},j) => {
                const angle = Math.atan2(to[1]-y,to[0]-x)*180/Math.PI;
                const length = Math.hypot(to[1]-y,to[0]-x)*f;
                return (
                    <g key={j} opacity={f}>
                        <g transform={`translate(${x} ${y}) rotate(${angle})`}>
                            <line x2={length} stroke={col} strokeWidth={2.4}/>
                            <path d={`M${length} 0l-9 -4v8Z`} fill={col}/>
                        </g>
                        <text x={to[0]} y={to[1]+dy} textAnchor="middle" fontSize={12} fill={col}>{label}</text>
                    </g>
                );
            })}
            <g opacity={rays[2].f}>
                <path d={`M${avg[0]} ${avg[1]}h38`} stroke={blue} strokeDasharray="2 2"/>
                <circle cx={avg[0]} cy={avg[1]} r={4} fill={blue} stroke={surface}/>
                <text x={avg[0]+41} y={avg[1]+4} fontSize={11} fill={blue}>Avg</text>
            </g>
            <circle cx={x} cy={y} r={3} fill="#fff"/>
            <g fontSize={13} textAnchor="middle">
                <text x={width*.25} y={height-12} fill={blue} opacity={rays[2].f}>Average · {Math.hypot(...average).toFixed(1)} m/s</text>
                <text x={width*.75} y={height-12} fill={accent} opacity={shown}>GPS · {Math.hypot(...velocities[1]).toFixed(1)} m/s</text>
            </g>
        </svg>
    );
}

// Original recorded fix and predictions from validation clip 0, gap 7,
// in metres relative to the midpoint of the two retained observations.
const estimates = [
    { name: "Straight line", point: [0,0], color: grey },
    { name: "Cubic", point: [.276,2.218], color: blue },
    { name: "Early network", point: [.419,2.830], color: accent },
] as const;
const recorded: Point = [.327,2.705];

function Recovery({ width, height, at }: Frame) {
    const zoom = smooth((at-.35)/.45);
    const y = height*.43;
    const scale = (width/28)**(1-zoom) * ((height-100)/1.35)**zoom;
    const map = (a: number,b: number): Point => [width/2+(a-recorded[0]*zoom)*scale, y-(b-recorded[1]*zoom)*scale];
    const [x0,y0] = map(...recorded);
    const fades = [1,smooth((at-.12)/.12),smooth((at-.24)/.12)];
    return (
        <svg width={width} height={height} role="img" aria-label="At 15 seconds, the straight line missed by 2.72 metres, cubic interpolation by 49 centimetres and the early network by 16 centimetres.">
            <defs><clipPath id="recovery-window"><rect y={28} width={width} height={height-93}/></clipPath></defs>
            <text x={width/2} y={18} textAnchor="middle" fill="#e4e4e7" fontSize={12}>
                {zoom<.5 ? "Three estimates for the same missing point" : "Position error at 15 seconds"}
            </text>
            <g clipPath="url(#recovery-window)">
                <g opacity={1-zoom}>
                    <line x1={map(-11.42,0)[0]} y1={map(0,0)[1]} x2={map(11.42,0)[0]} y2={map(0,0)[1]} stroke={grey} strokeDasharray="4 4"/>
                    {[-1,1].map(side => <circle key={side} cx={map(side*11.42,0)[0]} cy={map(0,0)[1]} r={4} fill="white"/>)}
                    <polyline points={stroke([map(-11.42,0),map(...recorded),map(11.42,0)])} fill="none" stroke="#71717a"/>
                </g>
                {[.25,.5].map(r => <circle key={r} cx={x0} cy={y0} r={r*scale} stroke="#3f3f46" opacity={zoom} fill="none"/>)}
                {estimates.map(({name,point,color},i) => {
                    const [x1,y1] = map(point[0],point[1]);
                    return <g key={name} opacity={fades[i]*(i===0 ? 1-zoom : 1)}>
                        <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeDasharray="3 2"/>
                        <circle cx={x1} cy={y1} r={4} fill={color}/>
                        <text x={x1+(i===2 ? 10 : -10)} y={y1+4} fontSize={12} fill={color} opacity={i===0 ? 1-zoom : zoom}
                            textAnchor={i===2 ? "start" : "end"}>{name}</text>
                    </g>;
                })}
                <circle cx={x0} cy={y0} r={5} fill={surface} stroke="white" strokeWidth={2}/>
                <text x={x0-11} y={y0+4} textAnchor="end" fontSize={12} fill="#fff">GPS</text>
            </g>
            {estimates.map(({name,point,color},i) => (
                <g key={name} opacity={fades[i]} fill={color} textAnchor="middle" fontSize={12}>
                    <text x={(i+.5)*width/3} y={height-35}>{name}</text>
                    <text x={(i+.5)*width/3} y={height-15}>{Math.round(Math.hypot(point[0]-recorded[0],point[1]-recorded[1])*100)} cm</text>
                </g>
            ))}
        </svg>
    );
}
