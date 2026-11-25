import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // emit folder/index.html so /projects and /projects/ both work on GitHub Pages
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
