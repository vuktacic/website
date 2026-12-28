import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Script from "next/script";
import SmoothScroll from "@/components/smooth-scroll";

const switzer = localFont({
    src: "../../public/fonts/switzer/Switzer-Variable.woff2",
    variable: "--font-switzer",
    weight: "100 900",
    style: "normal",
    display: "swap",
});

export const metadata: Metadata = {
    title: "Vuk Tacic",
    keywords: ["Vuk", "Vuk Tacic", "Zylve", "Vancouver", "dsac", "bcydc", "creekside robotics", "7688", "creekside", "byrne creek", "burnaby"],
    icons: {
        icon: [
            {
                media: '(prefers-color-scheme: light)',
                url: '/icons/icon-light.svg',
                href: '/icons/icon-light.svg',
            },
            {
                media: '(prefers-color-scheme: dark)',
                url: '/icons/icon.svg',
                href: '/icons/icon.svg',
            },
        ],
    },

    openGraph: {
        title: 'Vuk',
        description: 'UBC engineering student',
        url: 'https://vuktacic.com',
        siteName: 'Vuk Tacic',
        images: [
            {
                url: 'https://vuktacic.com/og.png', // Must be an absolute URL
                width: 2034,
                height: 629,
            },
        ],
    },
};

    export default function RootLayout({ children }: Readonly<{ children: React.ReactNode; }>) {
        return (
            <>
                <Script async src="https://www.googletagmanager.com/gtag/js?id=G-Z5XKY87YL8" />
                <Script id="google-analytics">{`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());

                gtag('config', 'G-Z5XKY87YL8');
            `}</Script>
                <html lang="en">
                    <body
                        className={`${switzer.variable} antialiased bg-zinc-950 text-white min-h-dvh font-sans overflow-x-hidden`}
                    >
                        <SmoothScroll>{children}</SmoothScroll>
                    </body>
                </html>
            </>
        );
}
