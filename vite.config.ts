/// <reference types="vitest" />

import { defineConfig } from 'vite';
import analog from '@analogjs/platform';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path'; 
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  build: {
    target: ['es2020'],
  },
  resolve: {
    mainFields: ['module'],
    alias: {
      '~': resolve(__dirname, 'src'),
    },
  },
  plugins: [
    analog({
      content: {
        highlighter: 'shiki',
      },
    }),
    tailwindcss(),
  ],
  assetsInclude: ['**/*.md'], // Markdown dosyalarını asset olarak treat et
  server: {
    fs: {
      allow: ['..', './src'], // File system access permissions
    },
    mimeTypes: {
      '.md': 'text/markdown', // Markdown için doğru MIME type
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['**/*.spec.ts'],
    reporters: ['default'],
  },
  define: {
    'import.meta.vitest': mode !== 'production',
  },
}));
