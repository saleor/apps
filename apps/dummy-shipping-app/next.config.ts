import { type NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@saleor/apps-shared", "@saleor/apps-ui", "@saleor/apps-ui-next"],
  bundlePagesRouterDependencies: true,
};

export default nextConfig;
