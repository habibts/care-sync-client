import type { NextConfig } from "next";
import { imageHosts } from "./src/lib/image-hosts";

const nextConfig: NextConfig = {
  experimental: {
    // The normal limit is 1 MB. Doctors can attach files up to 4 MB (DOCUMENT_MAX_MB).
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  images: {
    // next/image only loads remote images from hosts listed here.
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https", hostname })),
  },
};

export default nextConfig;
