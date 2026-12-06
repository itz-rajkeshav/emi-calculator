import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base is the repo name so assets resolve on GitHub Pages (/<repo>/)
export default defineConfig({
  plugins: [react()],
  base: '/emi-calculator/',
});
