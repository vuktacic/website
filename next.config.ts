import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "export",
    // Lets a phone on the same network use the dev server.
    allowedDevOrigins: ["10.0.0.*"],
    devIndicators: false,
};

// Adds tables and LaTeX to Markdown. Turbopack needs plugins by name.
const withMDX = createMDX({ options: { remarkPlugins: ["remark-gfm", "remark-math"], rehypePlugins: ["rehype-katex"] } });

export default withMDX(nextConfig);
