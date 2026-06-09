/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Cho phép ảnh placeholder chất lượng cao + object storage S3-compatible
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // avatar Google
      { protocol: "https", hostname: "**.amazonaws.com" }, // S3
      { protocol: "https", hostname: "**.supabase.co" }, // Supabase storage
    ],
  },
};

export default nextConfig;
