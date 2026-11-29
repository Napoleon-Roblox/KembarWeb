import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  readJsonBody,
  signAdminToken,
  verifyAdminToken,
  verifyPasscode,
} from './api/_lib/auth.js';
import {
  fetchSiteConfigFromSupabase,
  getSupabaseCredentials,
  isValidSiteConfig,
  saveSiteConfigToSupabase,
} from './api/_lib/supabaseStore.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  function sendJson(res: import('node:http').ServerResponse, status: number, data: unknown) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'local-supabase-api-middleware',
        configureServer(server) {
          server.middlewares.use('/api/verify-admin', async (req, res) => {
            if (req.method !== 'POST') {
              sendJson(res, 405, { ok: false, error: 'Method not allowed' });
              return;
            }

            const expected = env.ADMIN_PASSCODE?.trim();
            if (!expected) {
              sendJson(res, 503, {
                ok: false,
                error: 'ADMIN_PASSCODE belum diatur di file .env lokal.',
              });
              return;
            }

            try {
              const body = await readJsonBody(req);
              const input = typeof body?.passcode === 'string' ? body.passcode.trim() : '';
              if (!verifyPasscode(input, expected)) {
                sendJson(res, 401, { ok: false, error: 'Kode akses salah.' });
                return;
              }
              sendJson(res, 200, { ok: true, token: signAdminToken(expected) });
            } catch {
              sendJson(res, 400, { ok: false, error: 'Permintaan tidak valid.' });
            }
          });

          server.middlewares.use('/api/config', async (req, res) => {
            const creds = getSupabaseCredentials(env);

            if (req.method === 'GET') {
              if (!creds) {
                sendJson(res, 200, { configured: false, config: null });
                return;
              }
              try {
                const config = await fetchSiteConfigFromSupabase(creds);
                sendJson(res, 200, { configured: true, config });
              } catch (err) {
                sendJson(res, 502, {
                  configured: true,
                  config: null,
                  error:
                    err instanceof Error
                      ? err.message
                      : 'Gagal membaca dari Supabase.',
                });
              }
              return;
            }

            if (req.method === 'POST') {
              const secret = env.ADMIN_PASSCODE?.trim();
              const auth = req.headers.authorization || '';
              const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
              if (!secret || !verifyAdminToken(token, secret)) {
                sendJson(res, 401, { ok: false, error: 'Akses admin tidak valid.' });
                return;
              }
              if (!creds) {
                sendJson(res, 503, {
                  ok: false,
                  error:
                    'SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY belum diisi di .env lokal.',
                });
                return;
              }
              try {
                const body = await readJsonBody(req);
                if (!isValidSiteConfig(body?.config)) {
                  sendJson(res, 400, { ok: false, error: 'Format konfigurasi tidak valid.' });
                  return;
                }
                await saveSiteConfigToSupabase(creds, body.config);
                sendJson(res, 200, { ok: true });
              } catch (err) {
                sendJson(res, 400, {
                  ok: false,
                  error:
                    err instanceof Error
                      ? err.message
                      : 'Gagal menyimpan konfigurasi.',
                });
              }
              return;
            }

            sendJson(res, 405, { ok: false, error: 'Method not allowed' });
          });
        },
      },
    ],
  };
});
