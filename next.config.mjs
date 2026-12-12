/** @type {import('next').NextConfig} */
const nextConfig = {
  // The homepage is the walkable temple, a static page in public/home.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/home/index.html" }] };
  },
};

export default nextConfig;
