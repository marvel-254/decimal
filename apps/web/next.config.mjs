/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The shared backend workspace package is a local (file:) dependency of the
  // web app. The Vercel build root is apps/web and only the app directory is
  // uploaded, so the backend package lives in the monorepo (see vercel.json at
  // repo root with rootDirectory "apps/web" + monorepo install). transpilePackages
  // + the exports map in backend/package.json make the @decimal/backend/db/*
  // subpath imports resolve and compile in the web bundle.
  transpilePackages: ["@decimal/backend"],
};

export default nextConfig;
