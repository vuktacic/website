import type { Metadata } from "next";
import Landing from "@/components/landing";
import MountainArt, { mountainArtVariants, type MountainArtVariant } from "@/components/mountain-art";

type ArtPreviewProps = { params: Promise<{ variant: string }> };

export const dynamicParams = false;

export const metadata: Metadata = { robots: { index: false, follow: false } };

export function generateStaticParams() {
    return mountainArtVariants.map((variant) => ({ variant }));
}

/** Previews for choosing the landing artwork. `/` stays without it. */
export default async function ArtPreview({ params }: ArtPreviewProps) {
    const variant = (await params).variant as MountainArtVariant;
    return <Landing><MountainArt variant={variant} /></Landing>;
}
