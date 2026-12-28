import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "export",
    // Lets a phone on the same network use the dev server.
    allowedDevOrigins: ["10.0.0.*"],
    devIndicators: false,
};

export default nextConfig;
