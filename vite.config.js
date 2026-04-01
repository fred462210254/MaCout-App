import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifestFilename: 'manifest.json',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,txt}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: 'index.html',
        maximumFileSizeToCacheInBytes: 5000000,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365, // <line_number> an
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365, // <line_number> an
              },
            },
          }
        ]
      },
      includeAssets: ['favicon.ico', 'icons/*.png', 'screenshots/*.png'],
      manifest: {
        id: 'com.metier.app',
        name: 'MaCout - Atelier de Couture',
        short_name: 'MaCout',
        description: 'Gestion de mesures digital et catalogue d\'inspiration pour couturiers. Votre atelier de couture dans la poche.',
        theme_color: '#121212',
        background_color: '#121212',
        display: 'standalone',
        display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        lang: 'fr',
        dir: 'ltr',
        categories: ['lifestyle', 'business', 'productivity'],
        iarc_rating_id: 'e8463a5d-2222-4444-8888-c05DawIy1234',
        prefer_related_applications: false,
        related_applications: [
          {
            platform: 'play',
            url: 'https://play.google.com/store/apps/details?id=com.metier.app',
            id: 'com.metier.app'
          }
        ],
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'icons/icon-maskable.png',
            sizes: '1024x1024',
            type: 'image/png',
            purpose: 'maskable'
          }
        ],
        shortcuts: [
          {
            name: 'Mes Clients',
            short_name: 'Clients',
            description: 'Voir la liste de mes clients et mesures',
            url: '/clients',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }]
          },
          {
            name: 'Catalogue',
            short_name: 'Modèles',
            description: 'Voir mon catalogue de modèles',
            url: '/catalogue',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }]
          }
        ],
        screenshots: [
          {
            src: 'screenshots/dashboard.png',
            sizes: '1080x1920',
            type: 'image/png',
            label: 'Tableau de bord MaCout',
            form_factor: 'narrow'
          },
          {
            src: 'screenshots/clients.png',
            sizes: '1080x1920',
            type: 'image/png',
            label: 'Gestion des clients et mesures',
            form_factor: 'narrow'
          },
          {
            src: 'screenshots/wide.png',
            sizes: '1920x1080',
            type: 'image/png',
            label: 'MaCout sur Tablette / Desktop',
            form_factor: 'wide'
          }
        ]
      }
    })
  ],
})
