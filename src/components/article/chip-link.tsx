import SmartLink from "../smart-link";

/** The vcpu picture. Opens the simulator on its own site. */
export default function ChipLink() {
    return (
        <SmartLink href="https://cpu.vuktacic.com" className="hoverable group relative block">
            <img src="/projects/vcpu/chip.webp" alt="3D view of the vcpu chip layout with its wires lit up" width="760" height="590" className="frame aspect-video w-full bg-[#07080c] object-contain" />
            <span className="absolute bottom-4 left-4 bg-white px-4 py-2 font-semibold text-zinc-950 transition-colors duration-300 group-hover:bg-[#ffa1ad]">run the chip</span>
        </SmartLink>
    );
}
