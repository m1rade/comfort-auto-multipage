import { defineConfig } from 'vite';
import vituum from 'vituum';
import nunjucks from '@vituum/vite-plugin-nunjucks';

export default defineConfig({
  base: './',
  plugins: [
    vituum({
      pages: {
        normalizeBasePath: true,
      },
    }),
    nunjucks({
      root: './src',
    }),
  ],
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: ['./src/pages/**/*.njk'],
      output: {
        entryFileNames: 'js/[name]-[hash].js',
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames: asset => {
          const name = asset.names?.[0] ?? asset.name ?? '';
          if (name.endsWith('.css')) return 'css/[name]-[hash][extname]';
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
