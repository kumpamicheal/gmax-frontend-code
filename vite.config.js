// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    base: './', // 🔴 relative paths so WebView can load assets
    build: {
        rollupOptions: {

        },
    },
});
