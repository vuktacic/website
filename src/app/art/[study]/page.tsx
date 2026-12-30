import Landing from "@/components/landing";

const previews = ["tantalus", "planes", "relief", "engraving"] as const;

export const dynamicParams = false;

export function generateStaticParams() {
    return previews.map((study) => ({ study }));
}

export default async function Preview({ params }: { params: Promise<{ study: typeof previews[number] }> }) {
    const { study } = await params;
    return <Landing artwork={study} />;
}
