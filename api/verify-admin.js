import { readJsonBody, signAdminToken, verifyPasscode } from '../server/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const expected = process.env.ADMIN_PASSCODE?.trim();
  if (!expected) {
    return res.status(503).json({
      ok: false,
      error: 'ADMIN_PASSCODE belum diatur di Environment Variables Vercel.',
    });
  }

  try {
    const body = await readJsonBody(req);
    const input = typeof body?.passcode === 'string' ? body.passcode.trim() : '';

    if (!input) {
      return res.status(400).json({ ok: false, error: 'Kode akses wajib diisi.' });
    }

    if (!verifyPasscode(input, expected)) {
      return res.status(401).json({ ok: false, error: 'Kode akses salah.' });
    }

    const token = signAdminToken(expected);
    return res.status(200).json({ ok: true, token });
  } catch {
    return res.status(400).json({ ok: false, error: 'Permintaan tidak valid.' });
  }
}
