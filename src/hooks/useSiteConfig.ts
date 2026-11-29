import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_LOGO_SRC, siteConfig as defaultSiteConfig } from '../config/siteConfig';
import type { LinkItem, ProfileConfig, SiteConfig } from '../types/links';

const STORAGE_KEY = 'kembar_linkinbio_config_v1';

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'error';

interface RemoteConfigResponse {
  configured?: boolean;
  config?: SiteConfig | null;
  error?: string;
}

function cloneDefaultConfig(): SiteConfig {
  return {
    profile: { ...defaultSiteConfig.profile },
    links: defaultSiteConfig.links.map((item) => ({ ...item })),
    copyright: defaultSiteConfig.copyright,
  };
}

function normalizeConfig(candidate: Partial<SiteConfig> | null | undefined): SiteConfig {
  const fallback = cloneDefaultConfig();
  if (!candidate || typeof candidate !== 'object') {
    return fallback;
  }

  return {
    profile: {
      ...fallback.profile,
      ...(candidate.profile ?? {}),
      logoSrc: candidate.profile?.logoSrc?.trim() || DEFAULT_LOGO_SRC,
    },
    links: Array.isArray(candidate.links)
      ? candidate.links.map((item) => ({ ...item }))
      : fallback.links,
    copyright:
      typeof candidate.copyright === 'string' && candidate.copyright.trim().length > 0
        ? candidate.copyright
        : fallback.copyright,
  };
}

function loadInitialConfig(): SiteConfig {
  if (typeof window === 'undefined') {
    return cloneDefaultConfig();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return cloneDefaultConfig();
    }
    return normalizeConfig(JSON.parse(raw) as Partial<SiteConfig>);
  } catch {
    return cloneDefaultConfig();
  }
}

export function useSiteConfig(adminToken: string | null, onAuthExpired?: () => void) {
  const [config, setConfig] = useState<SiteConfig>(loadInitialConfig);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [dbConfigured, setDbConfigured] = useState<boolean | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  const tokenRef = useRef(adminToken);
  tokenRef.current = adminToken;

  const configRef = useRef(config);
  configRef.current = config;

  // Fetch live published config from Vercel storage on initial page load
  useEffect(() => {
    const controller = new AbortController();

    async function loadRemoteConfig() {
      try {
        const res = await fetch('/api/config', {
          signal: controller.signal,
          cache: 'no-store',
        });
        const text = await res.text();
        let data: RemoteConfigResponse = {};
        try {
          data = text ? (JSON.parse(text) as RemoteConfigResponse) : {};
        } catch {
          if (!res.ok) {
            setSyncStatus('error');
            setSyncError(`Endpoint /api/config error (${res.status}).`);
          }
          return;
        }

        setDbConfigured(Boolean(data.configured));

        if (!res.ok) {
          setSyncStatus('error');
          setSyncError(data.error || `Gagal memuat dari Supabase (${res.status}).`);
          return;
        }

        if (data.configured && data.config) {
          const normalized = normalizeConfig(data.config);
          setConfig(normalized);
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
          } catch {
            // Ignore localStorage quota failure if remote config loaded cleanly
          }
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setDbConfigured(false);
        }
      }
    }

    void loadRemoteConfig();
    return () => controller.abort();
  }, []);

  // Persist locally as quick cache
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setStorageWarning(null);
    } catch {
      setStorageWarning('Cache browser penuh. Gunakan logo berukuran lebih kecil.');
    }
  }, [config]);

  const persistToServer = useCallback(
    async (nextConfig: SiteConfig) => {
      const token = tokenRef.current;
      if (!token) {
        return;
      }

      setSyncStatus('saving');
      setSyncError(null);

      try {
        const res = await fetch('/api/config', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ config: nextConfig }),
        });

        const rawText = await res.text();
        let payload: { ok?: boolean; error?: string } = {};
        try {
          payload = rawText ? (JSON.parse(rawText) as { ok?: boolean; error?: string }) : {};
        } catch {
          setSyncStatus('error');
          setSyncError(`Server mengembalikan respons non-JSON (${res.status}).`);
          return;
        }

        if (res.status === 401) {
          setSyncStatus('error');
          setSyncError(payload.error || 'Sesi admin berakhir. Silakan login ulang.');
          onAuthExpired?.();
          return;
        }

        if (!res.ok || !payload.ok) {
          setSyncStatus('error');
          setSyncError(payload.error || `Gagal menyimpan ke Supabase (${res.status}).`);
          return;
        }

        setDbConfigured(true);
        setSyncStatus('saved');
      } catch {
        setSyncStatus('error');
        setSyncError('Koneksi ke server gagal. Klik Coba lagi.');
      }
    },
    [onAuthExpired]
  );

  const commitConfig = useCallback(
    (updater: (prev: SiteConfig) => SiteConfig) => {
      const next = updater(configRef.current);
      configRef.current = next;
      setConfig(next);
      void persistToServer(next);
    },
    [persistToServer]
  );

  const updateProfile = useCallback(
    (nextProfile: Partial<ProfileConfig>) => {
      commitConfig((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...nextProfile,
        },
      }));
    },
    [commitConfig]
  );

  const updateCopyright = useCallback(
    (copyright: string) => {
      commitConfig((prev) => ({
        ...prev,
        copyright,
      }));
    },
    [commitConfig]
  );

  const addLink = useCallback(
    (newItem: Omit<LinkItem, 'id'>) => {
      const id = `link-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      commitConfig((prev) => ({
        ...prev,
        links: [...prev.links, { ...newItem, id }],
      }));
    },
    [commitConfig]
  );

  const updateLink = useCallback(
    (id: string, updated: Partial<LinkItem>) => {
      commitConfig((prev) => ({
        ...prev,
        links: prev.links.map((item) => (item.id === id ? { ...item, ...updated } : item)),
      }));
    },
    [commitConfig]
  );

  const deleteLink = useCallback(
    (id: string) => {
      commitConfig((prev) => ({
        ...prev,
        links: prev.links.filter((item) => item.id !== id),
      }));
    },
    [commitConfig]
  );

  const moveLink = useCallback(
    (index: number, direction: 'up' | 'down') => {
      commitConfig((prev) => {
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= prev.links.length) {
          return prev;
        }
        const nextLinks = [...prev.links];
        const [moved] = nextLinks.splice(index, 1);
        nextLinks.splice(targetIndex, 0, moved);
        return {
          ...prev,
          links: nextLinks,
        };
      });
    },
    [commitConfig]
  );

  const importConfig = useCallback(
    (imported: SiteConfig) => {
      commitConfig(() => normalizeConfig(imported));
    },
    [commitConfig]
  );

  const resetAll = useCallback(() => {
    commitConfig(() => cloneDefaultConfig());
  }, [commitConfig]);

  const forceSync = useCallback(() => {
    void persistToServer(configRef.current);
  }, [persistToServer]);

  return {
    config,
    storageWarning,
    dbConfigured,
    syncStatus,
    syncError,
    forceSync,
    updateProfile,
    updateCopyright,
    addLink,
    updateLink,
    deleteLink,
    moveLink,
    importConfig,
    resetAll,
  };
}
