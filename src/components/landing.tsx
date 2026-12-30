import MountainArt, { type Artwork } from "@/components/mountain-art";
import { Bio, CurrentRole, Email, PreviousRoles, Socials } from "@/components/profile";
import SiteHeader from "@/components/site-header";
import Name from "@/components/svg/name";

export default function Landing({ artwork }: { artwork: Artwork }) {
    return (
        <div className="landing relative">
            <SiteHeader home />
            <main className="mx-auto grid w-full max-w-7xl gap-x-24 gap-y-[clamp(0.5rem,3dvh,2rem)] px-6 pt-[clamp(0.75rem,4dvh,3.5rem)] sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:px-24">
                <div className="max-w-xl space-y-[clamp(0.75rem,3dvh,2rem)]">
                    <div className="h-10 w-fit sm:h-12"><Name /></div>
                    <Bio />
                    <CurrentRole />
                    <PreviousRoles />
                </div>
                <div className="flex items-center gap-3 lg:h-12">
                    <div className="hidden lg:block"><Socials size={24} /></div>
                    <Email />
                </div>
            </main>
            <MountainArt artwork={artwork} />
        </div>
    );
}
