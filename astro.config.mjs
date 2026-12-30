import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  base: '/coppertools',
  output: 'static',
  integrations: [],
  vite: {
    plugins: [tailwindcss()],
  },
});