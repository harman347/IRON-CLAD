/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Constrain build-time parallelism. On low-memory machines the default
  // multi-worker static generation can fail to spawn (Windows VirtualAlloc /
  // "spawn UNKNOWN"). A single in-process path keeps the build stable.
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
};

export default nextConfig;
