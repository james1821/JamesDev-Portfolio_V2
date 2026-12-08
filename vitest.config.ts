import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    // Node-environment tests (server handlers, seed content) live in test/server.
    // Nuxt-environment tests (composables) live in test/nuxt, which
    // @nuxt/test-utils assigns to its own environment.
    include: ['test/**/*.{test,spec}.ts'],
    environment: 'node',
  },
})
