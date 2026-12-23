import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // The normal limit is 1 MB. Doctors can attach files up to 4 MB (DOCUMENT_MAX_MB).
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  images: {
    // next/image only loads remote images from hosts listed here.
    remotePatterns: [
      { protocol: "https", hostname: "i.ibb.co" }, // ImgBB uploads (avatars, licenses)
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // Google login avatars
      { protocol: "https", hostname: "randomuser.me" }, // sample doctor photos (UI phase)
    ],
  },
};

export default nextConfig;
