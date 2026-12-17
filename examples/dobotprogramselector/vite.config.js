import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {webmodbusVitePlugin} from '../../src/server/webmodbus-vite-plugin.js';

export default defineConfig({
    plugins: [
        react(),
        webmodbusVitePlugin()
    ],
    server: {
        allowedHosts: true
    }
});