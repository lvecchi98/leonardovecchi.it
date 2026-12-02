// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://leonardovecchi.it',
  trailingSlash: 'always',
  // Inglese predefinito dal 2026-12-02: i vecchi indirizzi rimandano ai nuovi
  redirects: {
    '/esperienze/': '/it/esperienze/',
    '/diario/': '/it/diario/',
    '/en/': '/',
    '/en/experience/': '/experience/',
    '/en/journal/': '/journal/',
  },
});
