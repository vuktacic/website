import { roles, socialLinks } from "@/content/profile";
import { ExternalIcon } from "./arrows";
import Icon from "./icon";
import SmartLink from "./smart-link";

function InlineLink({ href, label, children }: { href: string; label: string; children: string }) {
    return <SmartLink href={href} label={label} className="hoverable warm whitespace-nowrap text-zinc-200"><span className="lift lift-still">{children}</span></SmartLink>;
}

/** The three lines from the current site. */
export function Bio({ start = 0 }: { start?: number }) {
    const delay = (offset: number) => ({ "--i": start + offset }) as React.CSSProperties;

    return (
        <div className="space-y-2">
            <p className="fade-text" style={delay(0)}>
                i&apos;m a <InlineLink href="https://schulichleaders.com/scholars/" label="Schulich Leader Scholarships">schulich leader</InlineLink> &amp; engineering student @&nbsp;<InlineLink href="https://www.ubc.ca/" label="University of British Columbia">ubc</InlineLink>
            </p>
            <p className="fade-text" style={delay(1)}>skier &amp; mountain biker</p>
            <p className="fade-text" style={delay(2)}>i build (and break!) a lot of robots</p>
        </div>
    );
}

function RoleLink({ icon, alt, href, description, index }: { icon: string; alt: string; href: string; description: string; index: number }) {
    const cut = description.lastIndexOf(" ") + 1;

    return (
        <SmartLink href={href} className="hoverable fade-text flex min-h-6 w-full items-center gap-3">
            <img src={icon} alt={alt} width="28" height="28" className="wiggle wiggle-left" style={{ "--i": index } as React.CSSProperties} />
            <span className="min-w-0 flex-1">
                <span className="lift break-words">{description.slice(0, cut)}</span>
                <span className="whitespace-nowrap">
                    <span className="lift">{description.slice(cut)}</span>{" "}
                    <span className="nudge inline-block align-[-0.2em]"><ExternalIcon size={20} /></span>
                </span>
            </span>
        </SmartLink>
    );
}

export function Contact() {
    return (
        <div className="fade-text -ml-2.5 flex h-12 flex-wrap items-center gap-x-1 lg:ml-0">
            {socialLinks.map((link) => <Icon key={link.alt} {...link} size={24} />)}
            <span className="ml-2 text-sm text-zinc-400">vuktacic@student.ubc.ca</span>
        </div>
    );
}

export function CurrentRole() {
    return <RoleLink icon="/icons/ubc-aerodesign.png" alt="UBC AeroDesign" href="https://ubcaerodesign.com/" description="currently building a custom flight controller @ ubc aerodesign" index={3} />;
}

export function PreviousRoles() {
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold">previously:</h2>
            {roles.map((role, index) => <RoleLink key={role.alt} {...role} index={index + 4} />)}
        </div>
    );
}
