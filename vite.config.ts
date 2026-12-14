import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { lookup } from 'node:dns/promises';
import {
  grabCurriculumFromUrl,
  grabFacultyFromUrl,
  grabUniversityInfo,
  isPrivateOrReservedHost,
} from './src/server/uniExtractor';

function apiGrabUniversityPlugin(): Plugin {
  return {
    name: 'api-grab-university',
    configureServer(server) {
      server.middlewares.use('/api/grab-university', async (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        const chunks: Buffer[] = [];
        let totalBytes = 0;
        let aborted = false;

        req.on('error', () => {
          aborted = true;
          res.statusCode = 400;
          res.end();
        });
        req.on('data', (chunk: Buffer) => {
          totalBytes += chunk.byteLength;
          if (totalBytes > 16 * 1024) {
            aborted = true;
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: false,
                warnings: [],
                error: 'Request body too large',
              }),
            );
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        req.on('end', async () => {
          if (aborted) return;
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
              url?: string;
              subject?: string;
              curriculumOnly?: boolean;
              facultyOnly?: boolean;
            };
            const dnsCheck = async (hostname: string) => {
              const resolved = await lookup(hostname, { all: true });
              for (const entry of resolved) {
                if (isPrivateOrReservedHost(entry.address)) {
                  throw new Error('Resolved IP is private or loopback');
                }
              }
            };
            const llmCfg = {
              apiKey: process.env.LLM_API_KEY,
              baseUrl: process.env.LLM_BASE_URL,
              model: process.env.LLM_MODEL,
            };
            const result = body.facultyOnly
              ? await grabFacultyFromUrl(
                  body.url ?? '',
                  body.subject ?? '',
                  fetch,
                  dnsCheck,
                  llmCfg,
                )
              : body.curriculumOnly
                ? await grabCurriculumFromUrl(
                    body.url ?? '',
                    body.subject ?? '',
                    fetch,
                    dnsCheck,
                    llmCfg,
                  )
                : await grabUniversityInfo(
                    body.url ?? '',
                    body.subject ?? '',
                    fetch,
                    dnsCheck,
                    llmCfg,
                  );
            res.statusCode = result.ok ? 200 : 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: false,
                warnings: [],
                error: err instanceof Error ? err.message : 'Invalid request',
              }),
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), apiGrabUniversityPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
