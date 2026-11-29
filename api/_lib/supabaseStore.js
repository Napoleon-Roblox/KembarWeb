const TABLE_NAME = 'site_configs';
const ROW_ID = 'default';
const MAX_PAYLOAD_BYTES = 600_000;

export function getSupabaseCredentials(env = process.env) {
  const url = (
    env.SUPABASE_URL?.trim() ||
    env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    ''
  ).replace(/\/+$/, '');

  const serviceKey =
    env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    env.SUPABASE_SECRET_KEY?.trim() ||
    '';

  if (!url || !serviceKey) {
    return null;
  }

  return { url, serviceKey };
}

export function isValidSiteConfig(data) {
  return (
    Boolean(data) &&
    typeof data === 'object' &&
    Boolean(data.profile) &&
    typeof data.profile === 'object' &&
    Array.isArray(data.links) &&
    typeof data.copyright === 'string'
  );
}

function buildHeaders(serviceKey, extra = {}) {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...extra,
  };
}

function formatSupabaseError(status, rawText, action) {
  if (
    rawText.includes('42P01') ||
    rawText.includes('PGRST205') ||
    rawText.includes(TABLE_NAME)
  ) {
    return 'Tabel site_configs belum dibuat di Supabase. Jalankan isi supabase/schema.sql di SQL Editor Supabase.';
  }
  if (status === 401 || status === 403) {
    return 'SUPABASE_SERVICE_ROLE_KEY tidak valid atau ditolak Supabase.';
  }
  return `Supabase ${action} gagal (${status})${rawText ? `: ${rawText.slice(0, 140)}` : ''}`;
}

export async function fetchSiteConfigFromSupabase(creds) {
  const endpoint =
    `${creds.url}/rest/v1/${TABLE_NAME}` +
    `?id=eq.${encodeURIComponent(ROW_ID)}&select=config&limit=1`;

  const response = await fetch(endpoint, {
    headers: buildHeaders(creds.serviceKey),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(formatSupabaseError(response.status, text, 'GET'));
  }

  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) {
    return null;
  }

  const candidate = rows[0]?.config;
  return isValidSiteConfig(candidate) ? candidate : null;
}

export async function saveSiteConfigToSupabase(creds, config) {
  const serialized = JSON.stringify(config);
  if (Buffer.byteLength(serialized, 'utf8') > MAX_PAYLOAD_BYTES) {
    throw new Error('Ukuran data terlalu besar. Gunakan gambar logo yang lebih kecil.');
  }

  const endpoint = `${creds.url}/rest/v1/${TABLE_NAME}?on_conflict=id`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: buildHeaders(creds.serviceKey, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify([
      {
        id: ROW_ID,
        config,
        updated_at: new Date().toISOString(),
      },
    ]),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(formatSupabaseError(response.status, text, 'SAVE'));
  }
}
