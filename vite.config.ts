import { devtools } from '@tanstack/devtools-vite'
import { defineConfig } from 'vite'

import netlify from '@netlify/vite-plugin-tanstack-start'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { visualizer } from 'rollup-plugin-visualizer'
import svgr from 'vite-plugin-svgr'

import tailwindcss from '@tailwindcss/vite'
import viteReact from '@vitejs/plugin-react'

const config = defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  ssr: {
    noExternal: ['gsap', '@gsap/react'],
  },
  plugins: [
    devtools(),
    tailwindcss(),
    svgr(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: false,
        autoStaticPathsDiscovery: false,
      },
      pages: [
        {
          path: '/',
          prerender: { enabled: true },
        },
      ],
    }),
    viteReact(),
    netlify(),
    process.env.ANALYZE === 'true' &&
      visualizer({
        open: true,
        gzipSize: true,
        brotliSize: true,
        filename: 'bundle-stats.html',
      }),
  ],
})

export default config
