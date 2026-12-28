"use client";

import { useState } from "react";
import TextLink from "../text-link";

/** The live simulator, loaded only when asked for. */
export default function Simulator() {
    const [open, setOpen] = useState(false);

    return (
        <div>
            {open ? (
                <iframe src="https://cpu.vuktacic.com" title="vcpu simulator" className="h-[80vh] min-h-[36rem] w-full bg-zinc-900" />
            ) : (
                <button type="button" onClick={() => setOpen(true)} className="hoverable group relative block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-300">
                    <img src="/projects/vcpu/chip.webp" alt="" width="760" height="590" className="frame aspect-video w-full bg-[#07080c] object-contain" />
                    <span className="absolute bottom-4 left-4 bg-white px-4 py-2 font-semibold text-zinc-950 transition-colors duration-300 group-hover:bg-[#ffa1ad]">run the chip</span>
                </button>
            )}
            <p className="mt-2.5 text-sm"><TextLink href="https://cpu.vuktacic.com" iconSize={14}>open it full screen</TextLink></p>
        </div>
    );
}
