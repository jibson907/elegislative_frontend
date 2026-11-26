import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The React app calls /api on its own origin. In development Vite forwards those
// requests to the backend below (the live Vercel deployment by default).
// To use a local backend instead, create frontend/.env.local with:
//   VITE_BACKEND_URL=http://localhost:5050
// In production, vercel.json forwards /api to the same live backend.
const LIVE_BACKEND = 'https://elegislative-backend.vercel.app';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const target = env.VITE_BACKEND_URL || LIVE_BACKEND;

    return {
        plugins: [react()],
        server: {
            port: 5173,
            proxy: {
                '/api': { target, changeOrigin: true, secure: true },
            },
        },
    };
});
