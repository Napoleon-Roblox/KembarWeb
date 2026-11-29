export const ADMIN_TOKEN_KEY = 'kembar_admin_token_v1';

export function getStoredAdminToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const token = window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
  return token && token.includes('.') ? token : null;
}

export function storeAdminToken(token: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearStoredAdminToken(): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function hasAdminUrlTrigger(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.toLowerCase();
  return (
    params.has('admin') ||
    params.has('edit') ||
    hash === '#admin' ||
    hash === '#edit'
  );
}

export function clearAdminUrlTrigger(): void {
  if (typeof window === 'undefined') {
    return;
  }
  const url = new URL(window.location.href);
  url.searchParams.delete('admin');
  url.searchParams.delete('edit');
  if (url.hash.toLowerCase() === '#admin' || url.hash.toLowerCase() === '#edit') {
    url.hash = '';
  }
  window.history.replaceState({}, '', url.pathname + url.search + url.hash);
}
