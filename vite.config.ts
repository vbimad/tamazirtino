import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [tailwindcss(), react()],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    dedupe: ['react', 'react-dom'],
    alias: {
        'figma:asset/edbcc1f3ee8ba036068646186834f12ad90a721d.webp': path.resolve(__dirname, './src/assets/edbcc1f3ee8ba036068646186834f12ad90a721d.webp'),
        'figma:asset/34c8866b14de2eb081008c2a8a18b3419b58f4c5.webp': path.resolve(__dirname, './src/assets/34c8866b14de2eb081008c2a8a18b3419b58f4c5.webp'),
        'figma:asset/1f7f8873e6276ff819025b8d75d49f9689be2d5c.webp': path.resolve(__dirname, './src/assets/1f7f8873e6276ff819025b8d75d49f9689be2d5c.webp'),
        '@': path.resolve(__dirname, './src'),
      },
    },
  optimizeDeps: {
    include: ['react', 'react-dom', 'motion/react'],
  },
  build: {
    target: 'es2020',
    outDir: 'build',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    sourcemap: false,
    cssCodeSplit: true,
    reportCompressedSize: true,
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          // motion must be checked BEFORE the generic react/vendor catch-all
          // so it gets its own chunk instead of being swallowed by 'vendor'.
          if (id.includes('motion')) return 'motion';
          if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
            return 'vendor';
          }
          if (id.includes('@paypal')) return 'paypal';
          if (id.includes('@supabase')) return 'supabase';
          if (id.includes('lucide-react')) return 'icons';
          if (id.includes('react-helmet-async')) return 'helmet';
          if (id.includes('sonner')) return 'ui';
          if (id.includes('@radix-ui')) return 'radix';
          if (id.includes('recharts') || id.includes('d3-')) return 'charts';

          if (id.includes('date-fns') || id.includes('react-day-picker')) return 'dates';
          if (id.includes('react-hook-form')) return 'forms';
          if (id.includes('dompurify') || id.includes('crypto-js')) return 'security';
          if (id.includes('clsx') || id.includes('tailwind-merge') || id.includes('class-variance-authority')) return 'utils';
          if (id.includes('embla')) return 'carousel';

        },
      },
    },
  },
    server: {
      port: 3000,
      open: true,
      headers: {
        // Content Security Policy — restricts resource loading origins.
        // In development this is permissive for HMR/localhost; production CSP
        // should be stricter and set via hosting provider (Vercel, Netlify, etc.).
        'Content-Security-Policy': [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.paypal.com https://www.sandbox.paypal.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com",
          "img-src 'self' data: blob: https: http:",
          "connect-src 'self' https://*.supabase.co https://*.supabase.in wss://*.supabase.co https://www.paypal.com https://www.sandbox.paypal.com",
          "frame-src 'self' https://www.paypal.com https://www.sandbox.paypal.com https://www.google.com",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
          "frame-ancestors 'none'",
        ].join('; '),
        // Prevent clickjacking
        'X-Frame-Options': 'DENY',
        // Prevent MIME-type sniffing
        'X-Content-Type-Options': 'nosniff',
        // Control referrer information
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        // Opt out of FLoC / Topics API tracking
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
        // Enforce HTTPS (browsers will remember this for the specified duration)
        'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
        // Prevent XSS filter bypass in older browsers
        'X-XSS-Protection': '1; mode=block',
      },
    },
  });