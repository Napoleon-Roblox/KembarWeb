import { readJsonBody, verifyAdminToken } from './_lib/auth.js';
import {
  fetchSiteConfigFromSupabase,
  getSupabaseCredentials,
  isValidSiteConfig,
  saveSiteConfigToSupabase,
} from './_lib/supabaseStore.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  const creds = getSupabaseCredentials(process.env);

  if (req.method === 'GET') {
    if (!creds) {
      return res.status(200).json({ configured: false, config: null });
    }

    try {
      const config = await fetchSiteConfigFromSupabase(creds);
      return res.status(200).json({ configured: true, config });
    } catch (err) {
      return res.status(502).json({
        configured: true,
        config: null,
        error:
          err instanceof Error
            ? err.message
            : 'Gagal membaca konfigurasi dari Supabase.',
      });
    }
  }

  if (req.method === 'POST') {
    const secret = process.env.ADMIN_PASSCODE?.trim();
    if (!secret) {
      return res.status(503).json({
        ok: false,
        error: 'ADMIN_PASSCODE belum diatur di Environment Variables Vercel.',
      });
    }

    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!verifyAdminToken(token, secret)) {
      return res.status(401).json({
        ok: false,
        error: 'Sesi admin berakhir atau tidak valid. Silakan login ulang.',
      });
    }

    if (!creds) {
      return res.status(503).json({
        ok: false,
        error:
          'SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur di Vercel Environment Variables.',
      });
    }

    try {
      const body = await readJsonBody(req);
      const nextConfig = body?.config;
      if (!isValidSiteConfig(nextConfig)) {
        return res.status(400).json({ ok: false, error: 'Format konfigurasi tidak valid.' });
      }

      await saveSiteConfigToSupabase(creds, nextConfig);
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal menyimpan konfigurasi.',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
