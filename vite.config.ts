import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleGeminiRequest } from './server/gemini';

function geminiDevApi(apiKey: string | undefined): Plugin {
  return {
    name: 'gemini-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/gemini', (req, res) => {
        let aborted = false;

        req.on('aborted', () => {
          aborted = true;
        });

        req.on('error', () => {
          if (!res.headersSent) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
          }
          if (!res.writableEnded) {
            res.end(JSON.stringify({ error: 'Request stream error' }));
          }
        });

        res.on('error', () => {
          // Ignore response stream errors to avoid crashing the dev server
        });

        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Missing GEMINI_API_KEY env var' }));
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Allow', 'POST');
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }

        let raw = '';
        req.on('data', (chunk) => {
          raw += chunk;
        });

        req.on('end', async () => {
          try {
            if (aborted || res.writableEnded) return;

            const body = raw ? JSON.parse(raw) : {};
            const result = await handleGeminiRequest(body, apiKey);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Gemini request failed';
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: message }));
          }
        });

      });
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), geminiDevApi(env.GEMINI_API_KEY)],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
