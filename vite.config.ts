import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      headers: {
        'Content-Security-Policy':
          "frame-ancestors 'self' https://orbita.jfcp.netlify.app https://gilded-cobbler-4503c7.netlify.app https://ais-dev-h7ftriyj25fiedjqqtyikz-374628238275.europe-west2.run.app https://ais-pre-h7ftriyj25fiedjqqtyikz-374628238275.europe-west2.run.app https://aistudio.google.com https://makersuite.google.com;",
      },
    },
    preview: {
      headers: {
        'Content-Security-Policy':
          "frame-ancestors 'self' https://orbita.jfcp.netlify.app https://gilded-cobbler-4503c7.netlify.app https://ais-dev-h7ftriyj25fiedjqqtyikz-374628238275.europe-west2.run.app https://ais-pre-h7ftriyj25fiedjqqtyikz-374628238275.europe-west2.run.app https://aistudio.google.com https://makersuite.google.com;",
      },
    },
  };
});