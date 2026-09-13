import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, Plugin} from 'vite';
import {runGenerator} from './scripts/generate-sitemap';

function sitemapPlugin(): Plugin {
  return {
    name: 'vite-plugin-hongmanh-sitemap',
    buildStart() {
      try {
        runGenerator();
      } catch (e) {
        console.warn('Lỗi khi tự động tạo sitemap:', e);
      }
    },
    closeBundle() {
      try {
        runGenerator();
      } catch (e) {
        console.warn('Lỗi khi cập nhật sitemap sau bundle:', e);
      }
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), sitemapPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
