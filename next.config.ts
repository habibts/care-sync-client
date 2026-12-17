import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
