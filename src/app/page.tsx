import Bottom from "@/components/bottom";
import { Bio, Contact, CurrentRole, PreviousRoles } from "@/components/profile";
import SiteHeader from "@/components/site-header";
import Name from "@/components/svg/name";

export default function Home() {
    return (
        <>
            <SiteHeader home />
            <main className="mx-auto grid w-full max-w-7xl gap-x-24 gap-y-10 px-6 pt-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:px-24 lg:pt-14">
                <div className="max-w-xl">
                    <div className="mb-5 h-12 w-fit"><Name /></div>
                    <Bio />
                    <div className="mt-6 mb-8"><CurrentRole /></div>
                    <PreviousRoles />
                </div>
                <Contact />
            </main>
            <Bottom />
        </>
    );
}
