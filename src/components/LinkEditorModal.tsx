import { useState } from 'react';
import { Palette, X } from 'lucide-react';
import type { AccentTone, IconKey, LinkItem } from '../types/links';
import { COLOR_PRESETS, getCardTheme } from '../utils/colorTheme';
import { BrandMark } from './BrandMark';
import { ICON_OPTIONS, IconMapper } from './IconMapper';

interface LinkEditorModalProps {
  mode: 'create' | 'edit';
  initialItem?: LinkItem;
  logoSrc: string;
  onSave: (item: Omit<LinkItem, 'id'>, existingId?: string) => void;
  onClose: () => void;
}

const DEFAULT_NEW_ITEM: Omit<LinkItem, 'id'> = {
  title: '',
  statusText: 'Aktif',
  metaText: '',
  discordInviteCode: '',
  url: 'https://',
  icon: 'globe',
  accent: 'blue',
  customColor: '#3B82F6',
};

export function LinkEditorModal({
  mode,
  initialItem,
  logoSrc,
  onSave,
  onClose,
}: LinkEditorModalProps) {
  const [title, setTitle] = useState(initialItem?.title ?? DEFAULT_NEW_ITEM.title);
  const [url, setUrl] = useState(initialItem?.url ?? DEFAULT_NEW_ITEM.url);
  const [icon, setIcon] = useState<IconKey>(initialItem?.icon ?? DEFAULT_NEW_ITEM.icon);
  const [accent, setAccent] = useState<AccentTone>(
    initialItem?.accent ?? DEFAULT_NEW_ITEM.accent
  );
  const [customColor, setCustomColor] = useState(
    initialItem?.customColor ?? '#3B82F6'
  );
  const [statusText, setStatusText] = useState(
    initialItem?.statusText ?? DEFAULT_NEW_ITEM.statusText
  );
  const [metaText, setMetaText] = useState(initialItem?.metaText ?? '');
  const [discordInviteCode, setDiscordInviteCode] = useState(
    initialItem?.discordInviteCode ?? ''
  );

  const previewTheme = getCardTheme(accent, customColor);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUrl = url.trim();
    const finalUrl =
      cleanedUrl.startsWith('http://') ||
      cleanedUrl.startsWith('https://') ||
      cleanedUrl.startsWith('mailto:')
        ? cleanedUrl
        : `https://${cleanedUrl}`;

    onSave(
      {
        title: title.trim() || 'Link Baru',
        statusText: statusText.trim() || 'Aktif',
        metaText: metaText.trim() || undefined,
        discordInviteCode: discordInviteCode.trim() || undefined,
        url: finalUrl,
        icon,
        accent,
        customColor: accent === 'custom' ? customColor : undefined,
      },
      initialItem?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-editor-title"
    >
      <div className="royal-panel w-full max-w-[490px] rounded-2xl p-5 my-auto">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="link-editor-title" className="text-base font-extrabold text-white">
            {mode === 'create' ? 'Buat Card Baru' : `Edit Card: ${initialItem?.title}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor card"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#091536] border border-white/15 text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Live preview card */}
        <div className="mb-4 relative pb-[4px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[4px] bottom-0 rounded-2xl"
            style={{ backgroundColor: previewTheme.lipColor }}
          />
          <div
            style={{
              background: previewTheme.cardBg,
              borderColor: previewTheme.borderColor,
            }}
            className="relative z-10 overflow-hidden flex items-center gap-3.5 rounded-2xl border px-4 py-3"
          >
            <div className="card-dot-pattern pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="relative z-10 shrink-0 w-[52px] h-[52px] flex items-center justify-center">
              <svg viewBox="0 0 68 68" className="absolute inset-0 w-full h-full" aria-hidden="true">
                <circle
                  cx="34"
                  cy="34"
                  r="31"
                  fill="none"
                  stroke={previewTheme.ringStroke}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="10 5.6"
                />
              </svg>
              <div
                className="relative w-[40px] h-[40px] rounded-full border border-white/20 overflow-hidden"
                style={{ background: previewTheme.avatarGlow }}
              >
                <BrandMark src={logoSrc} size={40} className="w-full h-full rounded-full" />
              </div>
              <span
                className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full border-2 text-white"
                style={{
                  backgroundColor: previewTheme.badgeBg,
                  borderColor: previewTheme.badgeBorder,
                }}
              >
                <IconMapper name={icon} className="w-3 h-3" />
              </span>
            </div>

            <div className="relative z-10 min-w-0 flex-1">
              <p className="text-sm font-extrabold text-white truncate">
                {title.trim() || 'Judul Card'}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold"
                  style={{
                    backgroundColor: previewTheme.pillBg,
                    borderColor: previewTheme.pillBorder,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: previewTheme.statusDot }}
                  />
                  <span style={{ color: previewTheme.statusText }}>
                    {statusText.trim() || 'Aktif'}
                  </span>
                </span>
                {metaText.trim() && (
                  <span className="text-xs font-semibold text-white/85 truncate">
                    {metaText.trim()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Judul Card
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Instagram"
                className="editor-input"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Teks Pill Status
              </label>
              <input
                type="text"
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
                placeholder="Contoh: Online / Fast respon"
                className="editor-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
              URL Tujuan
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="editor-input"
              required
            />
          </div>

          {/* Icon selector */}
          <div>
            <label className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
              Ikon Platform
            </label>
            <div className="grid grid-cols-6 gap-1.5">
              {ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setIcon(opt.id)}
                    title={opt.label}
                    className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border text-[10px] font-medium cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#2563EB] border-[#FACC15] text-white'
                        : 'bg-[#091536] border-white/10 text-[#93A8CE] hover:text-white hover:border-white/30'
                    }`}
                  >
                    <IconMapper name={opt.id} className="w-4 h-4" />
                    <span className="truncate max-w-full">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color preset & custom color picker */}
          <div>
            <label className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
              Warna Card (Preset atau Custom)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_PRESETS.map((preset) => {
                const selected = accent === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAccent(preset.id)}
                    title={preset.label}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                      selected
                        ? 'bg-[#163370] border-[#FACC15] text-white'
                        : 'bg-[#091536] border-white/15 text-[#CBD5E1] hover:border-white/35'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: preset.swatch }}
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}

              <label
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                  accent === 'custom'
                    ? 'bg-[#163370] border-[#FACC15] text-white'
                    : 'bg-[#091536] border-white/15 text-[#CBD5E1] hover:border-white/35'
                }`}
              >
                <Palette className="w-3.5 h-3.5 text-[#FACC15]" aria-hidden="true" />
                <span>Custom</span>
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    setAccent('custom');
                  }}
                  aria-label="Pilih warna custom card"
                  className="w-5 h-5 rounded border-0 bg-transparent p-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Teks Samping Pill (Opsional)
              </label>
              <input
                type="text"
                value={metaText}
                onChange={(e) => setMetaText(e.target.value)}
                placeholder="Kosongkan jika tidak perlu"
                className="editor-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Kode Invite Discord Live (Opsional)
              </label>
              <input
                type="text"
                value={discordInviteCode}
                onChange={(e) => setDiscordInviteCode(e.target.value)}
                placeholder="Contoh: 27XaxAUu9k"
                className="editor-input"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#091536] border border-white/15 text-xs font-semibold text-[#CBD5E1] hover:text-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FACC15] text-[#09132E] text-xs font-extrabold hover:brightness-105 cursor-pointer"
            >
              {mode === 'create' ? 'Tambah Card' : 'Simpan Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
