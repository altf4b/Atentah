import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * O proxy abaixo é a peça central da comunicação frontend ↔ backend.
 * O navegador fala apenas com http://localhost:5173/api/...
 * e o Vite encaminha para a API em http://localhost:3000/api/...
 *
 * Vantagens: mesma origem (cookies HttpOnly funcionam), sem CORS no dia a dia
 * e nenhuma URL absoluta espalhada pelo código.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // host/porta/allowlist liberados para funcionar tanto em localhost quanto
    // atrás de um túnel de preview (ex.: *.e2b.app). Não muda nada no seu uso local.
    host: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
