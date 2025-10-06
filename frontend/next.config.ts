import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = config.resolve.alias || {};
    config.resolve.alias["@react-oauth/google"] = path.resolve(
      __dirname,
      "lib/google-oauth.tsx",
    );
    return config;
  },
};

export default nextConfig;
