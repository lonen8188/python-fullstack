
const backendUrl = (
  process.env.BACKEND_URL || "http://127.0.0.1:5000"
).replace(/\/+$/, "");

const nextConfig = {
  output: "standalone",

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
