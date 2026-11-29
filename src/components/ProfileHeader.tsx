import { useRef } from 'react';
import { BadgeCheck, Camera, Crown, Pencil } from 'lucide-react';
import type { ProfileConfig } from '../types/links';
import { BrandMark } from './BrandMark';

interface ProfileHeaderProps {
  profile: ProfileConfig;
  editMode?: boolean;
  onEditProfile?: () => void;
  onQuickLogoSelect?: (file: File) => void;
}

export function ProfileHeader({
  profile,
  editMode = false,
  onEditProfile,
  onQuickLogoSelect,
}: ProfileHeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header
      className="animate-enter royal-panel rounded-2xl p-4 sm:p-5 mb-4"
      style={{ animationDelay: '0ms' }}
    >
      {/* Two-tone headline inspired by marketplace hero typography */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="text-center sm:text-left flex-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)] leading-snug">
            {profile.headlinePrefix}{' '}
            <span className="text-[#FACC15]">{profile.headlineHighlight}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-[13px] text-[var(--text-muted)]">
            {profile.subtitle}
          </p>
        </div>

        {editMode && onEditProfile && (
          <button
            type="button"
            onClick={onEditProfile}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#163370] border border-[#60A5FA]/45 text-xs font-semibold text-white hover:bg-[#1E408C] transition-[background-color] duration-150 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-[#FACC15]" aria-hidden="true" />
            <span>Edit Profil</span>
          </button>
        )}
      </div>

      {/* Framed seller/creator profile strip */}
      <div className="relative rounded-xl bg-[#091536]/90 border border-[rgba(96,165,250,0.28)] px-3.5 py-3.5 sm:px-4">
        {/* Top gold pill */}
        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FACC15] to-[#F59E0B] text-[#09132E] text-[10px] font-extrabold tracking-wide mb-2.5 shadow-sm">
          <Crown className="w-3 h-3" aria-hidden="true" />
          <span>{profile.badgeText}</span>
        </div>

        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <div className="rounded-xl p-0.5 bg-gradient-to-br from-[#3B82F6] to-[#22D3EE]">
              <div className="rounded-[10px] bg-[#060F29] overflow-hidden">
                <BrandMark src={profile.logoSrc} alt={profile.displayName} size={48} className="block" />
              </div>
            </div>

            {editMode && onQuickLogoSelect && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onQuickLogoSelect(file);
                    }
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Ganti logo langsung"
                  aria-label="Ganti logo langsung"
                  className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#FACC15] text-[#09132E] border-2 border-[#091536] shadow-md hover:scale-105 transition-transform cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold text-[var(--text-primary)] truncate">
                {profile.displayName}
              </span>
              {profile.verified && (
                <BadgeCheck
                  className="w-4 h-4 shrink-0 fill-[#3B82F6]/25 stroke-[#60A5FA]"
                  aria-label="Verified"
                />
              )}
            </div>
            <p
              className="text-xs text-[#93C5FD] truncate"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {profile.username}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
