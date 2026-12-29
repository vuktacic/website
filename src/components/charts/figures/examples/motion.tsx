"use client";

import run from "@/content/data/examples/run.json";
import LineChart from "../../types/line";
import type { Spot } from "../../marks";

const time = { label: "time", unit: "s", format: ".2~f", ticks: [0, 4, 8, 12, 16] };
const braking = { x: [12, 14.2] as [number, number], label: "braking" };

/** Two plots with one cursor. They share it because `sync` has the same name. */
export default function MotionFigure() {
    return (
        <div className="space-y-6">
            <LineChart sync="example-motion" height={200} data={[{ name: "velocity", points: run.velocity as Spot[] }]} x={time} y={{ label: "velocity", unit: "m/s", zero: true }} notes={[braking]} label="Velocity over time" />
            <LineChart sync="example-motion" height={200} data={[{ name: "acceleration", points: run.acceleration as Spot[], color: "#4a9fd8" }]} x={time} y={{ label: "acceleration", unit: "m/s²" }} notes={[{ x: braking.x }]} label="Acceleration over time" />
        </div>
    );
}
