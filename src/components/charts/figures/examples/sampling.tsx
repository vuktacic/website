"use client";

import { useState } from "react";
import { Controls, Legend, Slider } from "../../controls";
import { Line, Points, type Spot } from "../../marks";
import Plot, { AxisX, AxisY, Sized, usePlot } from "../../plot";
import { COMPACT, accent, quiet, text } from "../../tokens";

const signal = 9;
const wave = (t: number, hertz: number) => Math.sin(2 * Math.PI * hertz * t);
const grid = Array.from({ length: 601 }, (_, i) => i / 600);

/** Which frequency the samples look like. Above twice the signal it's the signal itself. */
const alias = (rate: number) => signal - rate * Math.round(signal / rate);

/** Drag the rate below 18 Hz and the samples fit a slower wave than the real one. */
export default function SamplingFigure() {
    const [rate, setRate] = useState(40);
    const seen = alias(rate);

    return (
        <Sized>
            {(width) => (
                <>
                    <Legend keys={[{ name: `signal, ${signal} Hz`, color: quiet }, { name: "samples and the wave they fit", color: accent }]} />
                    <Plot width={width} height={width < COMPACT ? 220 : 260} x={{ domain: [0, 1], label: "time", unit: "s", ticks: [0, 0.25, 0.5, 0.75, 1] }} y={{ domain: [-1.15, 1.15], ticks: [-1, 0, 1], label: "amplitude" }} change={180} label={`A ${signal} hertz signal sampled at ${rate} hertz looks like ${Math.abs(seen).toFixed(1)} hertz`}>
                        <Waves rate={rate} seen={seen} />
                    </Plot>
                    <div className="mt-2"><Controls><Slider label="sample rate" min={4} max={60} value={rate} onChange={setRate} format={(value) => `${value} Hz`} /></Controls></div>
                </>
            )}
        </Sized>
    );
}

function Waves({ rate, seen }: { rate: number; seen: number }) {
    const { x, y, right, top } = usePlot();
    const trace = (hertz: number) => grid.map((t): Spot => [x(t), y(wave(t, hertz))]);
    const samples = Array.from({ length: rate + 1 }, (_, i): Spot => [x(i / rate), y(wave(i / rate, signal))]);
    const enough = rate > signal * 2;

    return (
        <>
            <AxisY />
            <AxisX />
            <Line points={trace(signal)} color={quiet} width={1.25} />
            <Line points={trace(seen)} />
            <Points points={samples} ring radius={3.25} />
            <text x={right} y={top - 16} textAnchor="end" className={text.value}>{enough ? `reads as ${signal} Hz` : `reads as ${Math.abs(seen).toFixed(1).replace(/\.0$/, "")} Hz, too slow`}</text>
        </>
    );
}
