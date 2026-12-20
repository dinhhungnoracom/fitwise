/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: {
    "/api/judge": ["./public/garments/*.jpg", "./public/demo/model-v2.png", "./public/demo/model-male.jpg"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "fabricvton-api.onrender.com" },
      { protocol: "https", hostname: "api.clothsyai.fabricvton.com" },
    ],
  },
};
export default nextConfig;
