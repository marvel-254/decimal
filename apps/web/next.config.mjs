import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Resolve the shared backend package's deep imports deterministically on
  // Vercel. The repo is an npm workspace; @decimal/backend is symlinked into
  // node_modules, but the Vercel build root is apps/web and webpack can fail
  // to trace `@decimal/backend/*` subpaths. Map them explicitly to the real
  // backend files so route handlers (e.g. /api/db/setup, /api/timetable/*)
  // can import migrate/seed/timetable/finance/mpesa.
  webpack(config) {
    const backendDir = path.resolve(process.cwd(), "../../backend");
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "@decimal/backend/db/migrate": path.join(backendDir, "db/migrate.ts"),
      "@decimal/backend/db/seed": path.join(backendDir, "db/seed.ts"),
      "@decimal/backend/db/timetable": path.join(backendDir, "db/timetable.ts"),
      "@decimal/backend/db/finance": path.join(backendDir, "db/finance.ts"),
      "@decimal/backend/db/client": path.join(backendDir, "db/client.ts"),
      "@decimal/backend/lib/mpesa": path.join(backendDir, "lib/mpesa.ts"),
      "@decimal/backend": path.join(backendDir, "db/timetable.ts"),
    };
    // Backend files import "dotenv", "pg", "@neondatabase/serverless".
    // Ensure they resolve from the backend package's own deps too.
    config.resolve.modules = [
      ...(config.resolve.modules || []),
      path.join(backendDir, "node_modules"),
    ];
    // Let Next.js trace these files into the serverless bundle.
    config.externals = config.externals || [];
    return config;
  },
};

export default nextConfig;
