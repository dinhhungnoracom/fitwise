/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "fabricvton-api.onrender.com" },
      { protocol: "https", hostname: "api.clothsyai.fabricvton.com" },
    ],
  },
};
export default nextConfig;
