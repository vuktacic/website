import createMDX from "@next/mdx";
import type { NextConfig } from "next";

// Pages called `page.dev.tsx` are for working on the site and stay out of the published build.
const internal = process.env.NODE_ENV === "development" || process.env.INTERNAL_PAGES === "1";

const nextConfig: NextConfig = {
    output: "export",
    pageExtensions: internal ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
    // Lets a phone on the same network use the dev server.
    allowedDevOrigins: ["10.0.0.*"],
    devIndicators: false,
};

// Adds tables and LaTeX to Markdown. Turbopack needs plugins by name.
const withMDX = createMDX({ options: { remarkPlugins: ["remark-gfm", "remark-math"], rehypePlugins: ["rehype-katex"] } });

export default withMDX(nextConfig);
