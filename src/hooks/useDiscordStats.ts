import { useEffect, useState } from 'react';

export interface DiscordStats {
  onlineCount: number | null;
  memberCount: number | null;
  loading: boolean;
}

interface DiscordInviteApiResponse {
  approximate_presence_count?: number;
  approximate_member_count?: number;
}

const REFRESH_INTERVAL_MS = 60_000;

export function useDiscordStats(inviteCode?: string): DiscordStats {
  const [stats, setStats] = useState<DiscordStats>({
    onlineCount: null,
    memberCount: null,
    loading: Boolean(inviteCode),
  });

  useEffect(() => {
    if (!inviteCode) {
      return;
    }

    const controller = new AbortController();

    async function fetchInviteCounts() {
      try {
        const response = await fetch(
          `https://discord.com/api/v9/invites/${encodeURIComponent(inviteCode!)}?with_counts=true`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`Discord API returned ${response.status}`);
        }
        const data = (await response.json()) as DiscordInviteApiResponse;
        setStats({
          onlineCount:
            typeof data.approximate_presence_count === 'number'
              ? data.approximate_presence_count
              : null,
          memberCount:
            typeof data.approximate_member_count === 'number'
              ? data.approximate_member_count
              : null,
          loading: false,
        });
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          return;
        }
        setStats((prev) => ({
          ...prev,
          loading: false,
        }));
      }
    }

    void fetchInviteCounts();
    const timerId = window.setInterval(fetchInviteCounts, REFRESH_INTERVAL_MS);

    return () => {
      controller.abort();
      window.clearInterval(timerId);
    };
  }, [inviteCode]);

  return stats;
}
