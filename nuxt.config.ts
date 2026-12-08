export default defineNuxtConfig({
  compatibilityDate: '2026-05-02',
  devtools: { enabled: true },
  devServer: { host: '0.0.0.0', port: 3000 },

  modules: ['@nuxtjs/tailwindcss', '@nuxt/image', '@nuxt/fonts'],
  components: [{ path: '~/components', pathPrefix: false }],
  css: ['~/assets/css/main.css'],

  future: { compatibilityVersion: 4 },
  experimental: { payloadExtraction: true },

  routeRules: {
    // Public pages are prerendered and regenerated at most once a minute. The
    // old 3600 window meant an edit could take an hour to appear, because ISR
    // caches the rendered page — not just the API response — for that long.
    '/': { isr: 60 },
    '/experience': { isr: 60 },
    '/projects': { isr: 60 },
    '/stack': { isr: 60 },
    '/certifications': { isr: 60 },
    // The dashboard is client-only: it keeps the Firebase web SDK out of the
    // server bundle and out of every public page's payload.
    '/admin/**': { ssr: false },
    '/api/content': { cache: { maxAge: 30, swr: true } },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0F1115' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
    pageTransition: { name: 'route-fade', mode: 'out-in' },
  },

  image: {
    quality: 76,
    format: ['webp', 'jpg'],
    screens: { xs: 360, sm: 640, md: 768, lg: 1024, xl: 1280 },
    domains: ['firebasestorage.googleapis.com', 'i.ibb.co', 'cdn.jsdelivr.net', 'media.licdn.com', 'res.cloudinary.com'],
  },

  // Self-hosted and subset at build time, so the stylesheet never blocks render
  // on a third-party request and the metric-adjusted fallbacks remove the shift.
  fonts: {
    families: [
      { name: 'Outfit', provider: 'google', weights: [300, 400, 500, 600, 700] },
      { name: 'Space Mono', provider: 'google', weights: [400, 700] },
    ],
  },

  typescript: { strict: true, typeCheck: false },

  nitro: {
    compressPublicAssets: { gzip: true, brotli: true },
    // A remote image host being briefly unreachable should not fail a deploy;
    // ISR regenerates these pages on first request anyway.
    prerender: { crawlLinks: false, routes: [], failOnError: false },
  },

  runtimeConfig: {
    // Falls back to the public project id: the service account belongs to the
    // same project, so there is no reason to set it twice.
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID || process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
    firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY || '',

    // Cloudinary hosts every uploaded asset. Only the cloud name and API key
    // reach the browser (in the upload signature response); the secret stays
    // here and is used solely to sign those uploads.
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
    siteUrl: process.env.SITE_URL || 'http://localhost:3000',

    public: {
      siteUrl: process.env.SITE_URL || 'http://localhost:3000',
      adminEmail: process.env.NUXT_PUBLIC_ADMIN_EMAIL || '',
      firebase: {
        apiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || '',
        authDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
        projectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
        storageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
        messagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || '',
      },
    },
  },
})
