import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { useDiscordStats } from '../hooks/useDiscordStats';
import type { LinkItem } from '../types/links';
import { getCardTheme } from '../utils/colorTheme';
import { BrandMark } from './BrandMark';
import { IconMapper } from './IconMapper';

function formatCount(value: number): string {
  return value.toLocaleString('id-ID');
}

interface LinkCardProps {
  item: LinkItem;
  index: number;
  logoSrc: string;
  editMode?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onEdit?: (item: LinkItem) => void;
  onDelete?: (id: string) => void;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
}

export function LinkCard({
  item,
  index,
  logoSrc,
  editMode = false,
  isFirst = false,
  isLast = false,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}: LinkCardProps) {
  const theme = getCardTheme(item.accent, item.customColor);
  const discordStats = useDiscordStats(item.discordInviteCode);
  const hasLiveDiscord = Boolean(item.discordInviteCode?.trim());

  const onlineNumber =
    discordStats.onlineCount !== null ? formatCount(discordStats.onlineCount) : null;
  const memberNumber =
    discordStats.memberCount !== null ? formatCount(discordStats.memberCount) : null;

  const isMail = item.url.startsWith('mailto:');

  const cardInner = (
    <>
      {/* Subtle interior dotted matrix */}
      <div className="card-dot-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Circular avatar + segmented dashed ring + platform corner badge */}
      <div className="relative z-10 shrink-0 w-[64px] h-[64px] flex items-center justify-center">
        <svg
          viewBox="0 0 68 68"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <circle
            cx="34"
            cy="34"
            r="31"
            fill="none"
            stroke={theme.ringStroke}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="10 5.6"
          />
        </svg>

        <div
          className="relative w-[50px] h-[50px] rounded-full border border-white/20 flex items-center justify-center overflow-hidden shadow-inner"
          style={{ background: theme.avatarGlow }}
        >
          <BrandMark src={logoSrc} alt={item.title} size={50} className="w-full h-full rounded-full" />
        </div>

        <span
          className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 text-white shadow-md"
          style={{
            backgroundColor: theme.badgeBg,
            borderColor: theme.badgeBorder,
          }}
          aria-hidden="true"
        >
          <IconMapper name={item.icon} className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Title + status pill + meta row */}
      <div className="relative z-10 min-w-0 flex-1">
        <h2 className="text-[17px] sm:text-lg font-extrabold tracking-tight text-white leading-tight truncate">
          {item.title}
        </h2>

        <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold"
            style={{
              backgroundColor: theme.pillBg,
              borderColor: theme.pillBorder,
            }}
          >
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span
                className="absolute inset-0 rounded-full opacity-35"
                style={{ backgroundColor: theme.statusDot }}
              />
              <span
                className="relative h-2 w-2 rounded-full"
                style={{ backgroundColor: theme.statusDot }}
              />
            </span>

            {hasLiveDiscord && onlineNumber !== null ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="font-bold text-white">{onlineNumber}</span>
                <span style={{ color: theme.statusText }}>online</span>
              </span>
            ) : hasLiveDiscord && discordStats.loading ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="font-bold text-white/75">...</span>
                <span style={{ color: theme.statusText }}>online</span>
              </span>
            ) : (
              <span style={{ color: theme.statusText }}>{item.statusText}</span>
            )}
          </span>

          {hasLiveDiscord && memberNumber !== null ? (
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px]">
              <span className="font-bold text-white">{memberNumber}</span>
              <span className="font-medium text-white/85">member</span>
            </span>
          ) : hasLiveDiscord && discordStats.loading ? (
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px]">
              <span className="font-bold text-white/75">...</span>
              <span className="font-medium text-white/80">member</span>
            </span>
          ) : (
            item.metaText && (
              <span className="text-xs sm:text-[13px] font-semibold text-white/90">
                {item.metaText}
              </span>
            )
          )}
        </div>
      </div>

      {/* Inline edit controls when in Edit Mode */}
      {editMode && (
        <div
          className="relative z-20 flex items-center gap-1 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onMoveUp?.(index)}
            title="Naikkan urutan"
            aria-label={`Naikkan urutan ${item.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#081230]/80 border border-white/15 text-white/80 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={() => onMoveDown?.(index)}
            title="Turunkan urutan"
            aria-label={`Turunkan urutan ${item.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#081230]/80 border border-white/15 text-white/80 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onEdit?.(item)}
            title="Edit card & warna"
            aria-label={`Edit ${item.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FACC15] text-[#09132E] hover:brightness-105 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(item.id)}
            title="Hapus card"
            aria-label={`Hapus ${item.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600/90 text-white hover:bg-rose-500 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );

  return (
    <div
      className="animate-enter relative pb-[4px]"
      style={{ animationDelay: `${80 + index * 55}ms` }}
    >
      {/* Static unmoving base layer underneath */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[4px] bottom-0 rounded-2xl"
        style={{ backgroundColor: theme.lipColor }}
      />

      {editMode ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => onEdit?.(item)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEdit?.(item);
            }
          }}
          style={{
            background: theme.cardBg,
            borderColor: theme.borderColor,
          }}
          className="royal-link-card group relative z-10 overflow-hidden flex items-center gap-3.5 sm:gap-4 w-full rounded-2xl border px-4 sm:px-5 py-4 text-left cursor-pointer"
        >
          {cardInner}
        </div>
      ) : (
        <a
          href={item.url}
          target={isMail ? undefined : '_blank'}
          rel={isMail ? undefined : 'noopener noreferrer'}
          style={{
            background: theme.cardBg,
            borderColor: theme.borderColor,
          }}
          className="royal-link-card group relative z-10 overflow-hidden flex items-center gap-4 w-full rounded-2xl border px-5 py-4 text-left"
        >
          {cardInner}
        </a>
      )}
    </div>
  );
}
