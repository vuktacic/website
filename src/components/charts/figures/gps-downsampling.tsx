"use client";

import { useId, useEffect, useRef, useState } from "react";
import { Choice, Controls, Slider } from "../controls";
import { useStill } from "../motion";
import { Sized } from "../plot";
import { accent } from "../tokens";

type Point = [number, number];

const modes = ["Dive", "Chase", "Split"] as const;
type Mode = (typeof modes)[number];

export default function GpsDownsamplingFigure() {
    const [mode, setMode] = useState<Mode>("Dive");
    return (
        <div className="text-sm text-zinc-300 tabular-nums">
            <Controls>
                <Choice label="Replay view" options={modes} value={mode} onChange={setMode} />
            </Controls>
            <Sized>
                {width => <Replay key={mode} width={width} mode={mode} />}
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

const blue = "#7dd3fc";
const stroke = (points: Point[]) => points.map(p => p.join(",")).join(" ");
function between(a: Point, b: Point, t: number): Point {
    return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
}



const theta = Math.atan2(track[16][1]-track[14][1], track[16][0]-track[14][0]);
const last = track.length - 1;
const phase = (t: number, start: number, end: number) => smooth((t-start)/(end-start));

// Interpolate display positions only. The markers meet at each retained fix.
function position(seconds: number, stride: number): Point {
    const i = Math.min(last-stride, Math.floor(seconds/stride)*stride);
    return between(track[i], track[i+stride], (seconds-i)/stride);
}

function Replay({ width, mode }: { width: number; mode: Mode }) {
    const split = mode === "Split";
    const dive = mode === "Dive";
    const chase = mode === "Chase";
    const { ref, at, control, seek } = useTimeline(dive ? 11500 : split ? 10500 : 15500);
    const height = width < 500 ? 300 : 360;
    const id = useId();
    // Dive traces the whole run before dropping to skier level. Chase starts
    // at the first fix and tightens the shot continuously. Split keeps a map.
    const t = dive ? 9 + 6*phase(at,.41,.94)
        : split ? 8 + 7*phase(at,.05,.93)
        : 15*(1 - Math.pow(1-Math.min(1,at/.69),1.55)) + 5*phase(at,.79,1);
    const zoom = dive ? phase(at,.20,.51) : split ? phase(at,.05,.78) : phase(at,0,.67);
    const focus = chase ? phase(at,.55,.69)*(1-phase(at,.79,.95)) : phase(at,.72,.98);
    const actual = position(t,1);
    const sparse = position(t,2);
    const distance = Math.hypot(actual[0]-sparse[0],actual[1]-sparse[1]);
    const frameTop = split ? Math.round(height*.34) : 32;
    const frameBottom = height-41;
    const h = frameBottom-frameTop;
    const overview = (width-38)/1218;
    const close = Math.min(width/32,h/13);
    const approach = split ? Math.min(width/135,h/95) : overview;
    const scale = approach**(1-zoom)*close**zoom * (dive ? .48+.52*focus : chase ? 1-.67*phase(at,.79,.96) : 1);
    const angle = -theta * (split ? 1 : zoom);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    // Interpolate the anchor in screen space to keep the skier in frame
    // throughout the change from the full map to a moving camera.
    const offset = split ? 0 : 1-zoom;
    const anchorX = width/2 + offset*(actual[0]-463)*overview;
    const anchorY = (frameTop+frameBottom)/2 - offset*(actual[1]-51)*overview - focus*1.35*scale;
    const map = ([x,y]: Point): Point => [
        anchorX+scale*((x-actual[0])*cos-(y-actual[1])*sin),
        anchorY-scale*((x-actual[0])*sin+(y-actual[1])*cos),
    ];
    const pixels = track.map(map);
    const [bx,by] = map(sparse);
    const show = dive ? phase(at,.72,.88) : split ? 1 : phase(zoom,.36,.85);
    const marker = dive ? phase(at,.18,.30) : 1;
    const travelled = [...pixels.slice(0,Math.floor(t)+1),map(actual)];
    const overviewTrace = dive && at < .24;
    const grid = scale * (scale < .55 ? 100 : scale < 3 ? 20 : 5);
    const [gx,gy] = pixels[15];

    return (
        <div ref={ref}>
            <div className="flex items-center justify-between gap-2">
                <span>{overviewTrace ? "104 seconds of skiing" : "One turn, two sampling rates"}</span>
                {control}
            </div>
            <svg width={width} height={height} role="img"
                aria-label="Zooming in on a recorded ski turn. At 15 seconds the two-second estimate is 2.7 metres from the recorded position.">
                <defs>
                    <clipPath id={id}><rect y={frameTop} width={width} height={h}/></clipPath>
                    <pattern id={id+"-grid"} width={grid} height={grid} patternUnits="userSpaceOnUse" x={gx} y={gy}>
                        <path d={`M0 ${grid}V0H${grid}`} fill="none" stroke="#27272a"/>
                    </pattern>
                </defs>
                <g fontSize={12}>
                    <text x={1} y={19} fill={accent}>● 1 s GPS</text>
                    <text x={86} y={19} fill={blue}>○ 2 s estimate</text>
                    <text x={width-2} y={19} fill="#fafafa" textAnchor="end">{overviewTrace ? "0–104 s" : t.toFixed(1)+" s"}</text>
                </g>
                {split && <Locator width={width} height={frameTop-34} actual={actual}/>}
                <g clipPath={`url(#${id})`}>
                    <rect width={width} height={height} fill={`url(#${id}-grid)`} opacity={.74}/>
                    <polyline points={stroke(pixels)} fill="none" stroke="#52525b" strokeWidth={2}/>
                    {dive && <polyline points={stroke(pixels)} pathLength={1} strokeDasharray={`${Math.min(1,at/.19)} 1`}
                        fill="none" stroke={accent} strokeWidth={2.5} opacity={1-zoom}/>}
                    <polyline points={stroke(travelled)} fill="none" stroke={accent} strokeWidth={2.6} strokeLinejoin="round"/>
                    <g opacity={show}>
                        <polyline points={stroke(pixels.filter((_,j)=>j%2===0))} fill="none" stroke={blue} strokeDasharray="5 4" strokeWidth={1.7}/>
                        {pixels.slice(0,26).map(([x,y],i) => (
                            <circle key={i} cx={x} cy={y} r={i%2 ? 3 : 4} fill={i%2 ? accent : "white"}/>
                        ))}
                        <line x1={anchorX} y1={anchorY} x2={bx} y2={by} stroke="white" strokeDasharray="3 2"/>
                        <circle cx={bx} cy={by} r={7} fill="none" stroke={blue} strokeWidth={2}/>
                    </g>
                    <g opacity={marker}>
                        <circle cx={anchorX} cy={anchorY} r={14} fill={accent} opacity={.17}/>
                        <circle cx={anchorX} cy={anchorY} r={5} fill={accent}/>
                    </g>
                    <g opacity={chase ? phase(at,.67,.71)*(1-phase(at,.77,.79)) : phase(at,.90,.99)} fontSize={12} textAnchor="middle">
                        <text x={anchorX} y={anchorY-23} fill={accent}>Recorded</text>
                        <text x={bx} y={by+26} fill={blue}>Estimate</text>
                        {[14,16].map(i => <text key={i} x={pixels[i][0]} y={pixels[i][1]-14} fill="white">{i} s</text>)}
                    </g>
                </g>
                <text x={width/2} y={height-14} textAnchor="middle" fill="#e4e4e7" fontSize={14}>
                    {chase && at > .99 ? "Back together at 20 s" : overviewTrace ? "Watch the first bend" : show < .5 ? "Following the skier" : distance.toFixed(1)+" m apart"}
                </text>
            </svg>
            <Slider label="Replay" min={0} max={100} step={1} value={Math.round(at*100)}
                onChange={n=>seek(n/100)} format={n=>n+"%"} />
        </div>
    );
}

function Locator({ width, height, actual }: { width: number; height: number; actual: Point }) {
    // Keep the entire approach and exit visible while the lower view zooms.
    const angle = -theta;
    const center = track[15];
    const scale = Math.min((width-26)/150,(height-12)/82);
    const map = ([x,y]: Point): Point => [
        width/2 + ((x-center[0])*Math.cos(angle)-(y-center[1])*Math.sin(angle))*scale,
        36 - ((x-center[0])*Math.sin(angle)+(y-center[1])*Math.cos(angle))*scale,
    ];
    const [x,y] = map(actual);
    return (
        <g>
            <polyline points={stroke(track.slice(7,24).map(map))} stroke="#a1a1aa" strokeWidth={1.6} fill="none"/>
            <circle cx={x} cy={y} r={8} fill={accent} opacity={.2}/>
            <circle cx={x} cy={y} r={3.5} fill={accent}/>
            <path d={`M${x} ${y+6}V${height+30}`} stroke={accent} opacity={.6} strokeDasharray="2 3"/>
            <line x1={0} x2={width} y1={height+32} y2={height+32} stroke="#3f3f46"/>
        </g>
    );
}
