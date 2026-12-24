import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingleFile = process.env.SINGLEFILE === '1';

export default defineConfig({
  plugins: isSingleFile ? [viteSingleFile()] : [],
  base: './',
  build: {
    target: 'es2020',
    ...(isSingleFile ? { assetsInlineLimit: 100000000 } : {}),
  },
});
