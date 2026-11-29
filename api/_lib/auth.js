import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function sha256(value) {
  return createHash('sha256').update(value, 'utf8').digest();
}

export function verifyPasscode(input, expected) {
  if (!input || !expected) {
    return false;
  }
  return timingSafeEqual(sha256(input), sha256(expected));
}

export function signAdminToken(secret) {
  const exp = String(Date.now() + TOKEN_TTL_MS);
  const sig = createHmac('sha256', secret).update(exp).digest('hex');
  return `${exp}.${sig}`;
}

export function verifyAdminToken(token, secret) {
  if (!token || !secret || typeof token !== 'string') {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [exp, sig] = parts;
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || Date.now() > expNum) {
    return false;
  }
  const expectedSig = createHmac('sha256', secret).update(exp).digest('hex');
  if (sig.length !== expectedSig.length) {
    return false;
  }
  return timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expectedSig, 'utf8'));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}
