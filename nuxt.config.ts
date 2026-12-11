export default defineNuxtConfig({
  compatibilityDate: '2026-12-10',
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  app: { head: { title: 'Foresee — Machine Lab', meta: [{ name: 'description', content: 'An interactive CNC milling machine and predictive maintenance simulator.' }] } },
})
