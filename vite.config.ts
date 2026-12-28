import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'child_process';

// The page-rendering pass (vite build --ssr) reuses this config and does not need to repeat this step.
if (!process.argv.includes('--ssr') && !process.env.SKIP_SUPABASE_MIGRATION) try {
  console.log('--- RUNNING SUPABASE MIGRATION AUTOMATICALLY ---');
  execSync('npx supabase migration up', { stdio: 'inherit' });
  console.log('--- MIGRATION COMPLETE ---');
} catch (e) {
  console.error('Migration failed:', e);
}

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  // Bundle dependencies into the build-time renderer so CommonJS/ESM differences cannot break it.
  ssr: { noExternal: true },
  build: isSsrBuild ? { outDir: 'dist-ssr', copyPublicDir: false } : {
    sourcemap: true,
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('scheduler')) {
              return 'vendor-react';
            }
            if (id.includes('@supabase')) {
              return 'vendor-supabase';
            }
            return 'vendor-libs';
          }
        },
      },
    },
  },
}));
