import type { NextConfig } from 'next'

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim()
const normalizedBasePath = rawBasePath?.replace(/^\/+|\/+$/g, '')
const basePath = normalizedBasePath ? `/${normalizedBasePath}` : ''

// Additional origins allowed to load Next.js development resources.
const devAllowedOrigins = process.env.DEV_ALLOWED_ORIGINS
  ? process.env.DEV_ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
  : []

const nextConfig: NextConfig = {
  ...(devAllowedOrigins.length > 0 ? { allowedDevOrigins: devAllowedOrigins } : {}),

  // Static export keeps deployment compatible with file-based hosts.
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  ...(basePath ? { basePath } : {}),
}

export default nextConfig
