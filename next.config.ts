import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // o endereço antigo (.vercel.app) manda todo mundo pro domínio próprio
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "otavio-ramalho.vercel.app" }],
        destination: "https://www.otavioramalho.dev/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
