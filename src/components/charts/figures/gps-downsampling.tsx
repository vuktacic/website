"use client";

import { useId, useEffect, useRef, useState } from "react";
import { Slider } from "../controls";
import { useStill } from "../motion";
import { Sized } from "../plot";
import { accent } from "../tokens";

type Point = [number, number];

export default function GpsDownsamplingFigure() {
    return (
        <div className="text-sm text-zinc-300 tabular-nums">
            <Sized>{width => <Replay width={width} />}</Sized>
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

function Replay({ width }: { width: number }) {
    const { ref, at, control, seek } = useTimeline(14200);
    const height = width < 500 ? 300 : 360;
    const id = useId();
    // Follow the skier, pause on the interpolated point, then reveal the fix.
    const t = 15*(1 - Math.pow(1-Math.min(1,at/.59),1.55)) + phase(at,.85,1);
    const zoom = phase(at,0,.58);
    const lock = phase(at,.42,.59);
    const reveal = phase(at,.68,.77);
    const actual = position(t,1);
    const sparse = position(t,2);
    const camera = between(actual, between(track[14],track[16],.5),lock);
    const frameTop = 34;
    const h = height-88;
    const overview = (width-38)/1218;
    const close = Math.min(width/30,h/10);
    const scale = overview**(1-zoom)*close**zoom;
    const angle = -theta*zoom;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const cx = width/2 + (1-zoom)*(camera[0]-463)*overview;
    const cy = frameTop+h/2 - (1-zoom)*(camera[1]-51)*overview + lock*1.35*scale;
    const map = ([x,y]: Point): Point => [
        cx+scale*((x-camera[0])*cos-(y-camera[1])*sin),
        cy-scale*((x-camera[0])*sin+(y-camera[1])*cos),
    ];
    const pixels = track.map(map);
    const [bx,by] = map(sparse);
    const [ax,ay] = map(actual);
    const show = phase(zoom,.30,.75);
    const travelled = [...pixels.slice(0,Math.floor(t)+1),map(actual)];
    const grid = scale * (scale < .55 ? 100 : scale < 3 ? 20 : 5);
    const [gx,gy] = pixels[15];
    const [mx,my] = map(position(15,2));
    const error = Math.hypot(gx-mx,gy-my)/scale;
    const hidden = phase(at,.37,.48);
    const line = stroke(pixels.filter((_,i)=>i%2===0));
    const caption = at < .37 ? "Following the recorded run" :
        at < .59 ? "One reading every two seconds" :
        at < .68 ? "Where was I at 15 s?" :
        at < .77 ? "Reveal the missing GPS point" :
        "The straight line missed by "+error.toFixed(1)+" m";

    return (
        <div ref={ref}>
            <div className="flex items-center justify-between gap-2">
                <span>The missing second</span>
                {control}
            </div>
            <svg width={width} height={height} role="img"
                aria-label="The GPS point at 15 seconds lies 2.7 metres outside the straight line joining the readings at 14 and 16 seconds.">
                <defs>
                    <clipPath id={id}><rect y={frameTop} width={width} height={h}/></clipPath>
                    <pattern id={id+"-grid"} width={grid} height={grid} patternUnits="userSpaceOnUse" x={gx} y={gy}>
                        <path d={`M0 ${grid}V0H${grid}`} fill="none" stroke="#27272a"/>
                    </pattern>
                </defs>
                <g fontSize={12}>
                    <text x={1} y={19} fill={accent}>● 1 Hz GPS</text>
                    <text x={85} y={19} fill={blue}>○ 0.5 Hz track</text>
                    <text x={width-2} y={19} fill="#fafafa" textAnchor="end">{t.toFixed(1)} s</text>
                </g>
                <g clipPath={`url(#${id})`}>
                    <rect width={width} height={height} fill={`url(#${id}-grid)`} opacity={.74}/>
                    <polyline points={stroke(pixels)} stroke="#52525b" strokeWidth={2} fill="none" opacity={1-hidden}/>
                    <polyline points={stroke(travelled)} fill="none" stroke={accent} strokeWidth={2.6} opacity={1-hidden}/>
                    <g opacity={show}>
                        <polyline points={line} fill="none" stroke={blue} strokeDasharray="5 4" strokeWidth={2}/>
                        {pixels.slice(0,26).map(([x,y],i) => i%2===0 &&
                            <circle key={i} cx={x} cy={y} r={4} fill="white"/>)}
                        <circle cx={bx} cy={by} r={7} fill="none" stroke={blue} strokeWidth={2}/>
                    </g>
                    <g opacity={lock} fontSize={12} textAnchor="middle">
                        {[14,16].map(i => <text key={i} x={pixels[i][0]} y={pixels[i][1]+25} fill="white">{i} s</text>)}
                        <text x={mx} y={my+25} fill={blue}>Estimate · 15 s</text>
                        <circle cx={mx} cy={my} r={4} fill={blue}/>
                    </g>
                    <g opacity={reveal}>
                        <polygon points={stroke(pixels.slice(14,17))} fill={accent} fillOpacity={.12}/>
                        <polyline points={stroke(pixels.slice(14,17))} fill="none" stroke={accent} strokeWidth={2.6}/>
                        <line x1={gx} y1={gy} x2={mx} y2={my} stroke="white" strokeWidth={1.5}/>
                        <circle cx={gx} cy={gy} r={5} fill={accent}/>
                        <text x={gx} y={gy-21} fill={accent} textAnchor="middle" fontSize={13}>Recorded · 15 s</text>
                    </g>
                    <g opacity={1-hidden+reveal}>
                        <circle cx={ax} cy={ay} r={14} fill={accent} opacity={.17}/>
                        <circle cx={ax} cy={ay} r={5} fill={accent}/>
                    </g>
                </g>
                <text x={width/2} y={height-21} textAnchor="middle" fill="#e4e4e7" fontSize={width < 340 ? 12 : 14}>{caption}</text>
            </svg>
            <Slider label="Replay" min={0} max={100} step={1} value={Math.round(at*100)}
                onChange={n=>seek(n/100)} format={n=>n+"%"} />
        </div>
    );
}
