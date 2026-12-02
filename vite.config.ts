// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      VitePWA({
        strategies: "generateSW",
        registerType: "autoUpdate",
        // The guarded wrapper in src/pwa-setup.ts is the only registrar.
        injectRegister: null,
        devOptions: { enabled: false },
        filename: "sw.js",
        manifest: {
          name: "Geekie I-Solutions Limited",
          short_name: "Geekie",
          description:
            "Africa's School Digital Transformation Company — GPortal Suite, SchoolDOS, SSTF and the Smart School Revolution.",
          id: "/",
          start_url: "/",
          scope: "/",
          display: "standalone",
          orientation: "portrait-primary",
          background_color: "#ffffff",
          theme_color: "#1a2a6c",
          categories: ["education", "business", "productivity"],
          icons: [
            { src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
            { src: "/pwa-512.png", sizes: "512x512", type: "image/png" },
            { src: "/pwa-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          ],
          shortcuts: [
            { name: "Book a demo", url: "/demo" },
            { name: "GPortal Suite", url: "/gportal" },
            { name: "Research blog", url: "/blog" },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,jpg,jpeg,svg,webp,woff2}"],
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: "/",
          navigateFallbackDenylist: [/^\/~oauth/, /^\/api\//, /^\/admin/, /^\/staff-bank-details/, /^\/auth/, /^\/reset-password/, /^\/sitemap\.xml$/],
          runtimeCaching: [
            {
              // Private workstation and staff pages must never be cached offline.
              urlPattern: ({ url }) => /^\/(admin(?:\/|$)|staff-bank-details(?:\/|$)|auth(?:\/|$)|reset-password(?:\/|$)|_serverFn(?:\/|$))/.test(url.pathname),
              handler: "NetworkOnly",
            },
            {
              // HTML navigations must never be served cache-first.
              urlPattern: ({ request, url }) => request.mode === "navigate" && !/^\/(admin(?:\/|$)|staff-bank-details(?:\/|$)|auth(?:\/|$)|reset-password(?:\/|$))/.test(url.pathname),
              handler: "NetworkFirst",
              options: {
                cacheName: "geekie-pages",
                networkTimeoutSeconds: 4,
                expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 },
                // When the network fails and nothing is cached, show the branded offline page.
                precacheFallback: { fallbackURL: "/offline.html" },
              },
            },
            {
              // Offline submissions: replayed by the browser via Background Sync.
              urlPattern: ({ url }) => url.pathname === "/api/public/offline-sync",
              handler: "NetworkOnly",
              method: "POST",
              options: {
                backgroundSync: {
                  name: "geekie-offline-sync",
                  options: { maxRetentionTime: 60 * 24 },
                },
              },
            },
            {
              urlPattern: ({ request, sameOrigin }) =>
                sameOrigin && (request.destination === "image" || request.destination === "font"),
              handler: "CacheFirst",
              options: {
                cacheName: "geekie-media",
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
              },
            },
            {
              urlPattern: ({ url }) => url.origin === "https://fonts.gstatic.com",
              handler: "CacheFirst",
              options: {
                cacheName: "geekie-google-fonts",
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              },
            },
          ],
        },
      }),
    ],
  },
});
