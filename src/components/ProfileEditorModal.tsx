import { useRef, useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import { DEFAULT_LOGO_SRC } from '../config/siteConfig';
import type { ProfileConfig } from '../types/links';
import { readLogoFileAsDataUrl } from '../utils/imageUpload';
import { BrandMark } from './BrandMark';

interface ProfileEditorModalProps {
  profile: ProfileConfig;
  copyright: string;
  onSave: (profile: ProfileConfig, copyright: string) => void;
  onClose: () => void;
}

export function ProfileEditorModal({
  profile,
  copyright,
  onSave,
  onClose,
}: ProfileEditorModalProps) {
  const [form, setForm] = useState<ProfileConfig>({ ...profile });
  const [footerText, setFooterText] = useState(copyright);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    try {
      const dataUrl = await readLogoFileAsDataUrl(file);
      setForm((prev) => ({ ...prev, logoSrc: dataUrl }));
    } catch (err) {
      setUploadError((err as Error).message || 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        ...form,
        logoSrc: form.logoSrc.trim() || DEFAULT_LOGO_SRC,
        displayName: form.displayName.trim() || 'Kembar Community',
        username: form.username.trim() || '@kembarcommunity',
        badgeText: form.badgeText.trim() || 'OFFICIAL HUB',
      },
      footerText.trim() || '© 2026 Kembar Community'
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-editor-title"
    >
      <div className="royal-panel w-full max-w-[480px] rounded-2xl p-5 my-auto">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="profile-editor-title" className="text-base font-extrabold text-white">
            Edit Profil &amp; Logo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor profil"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#091536] border border-white/15 text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Logo upload & URL */}
          <div className="rounded-xl bg-[#091536]/85 border border-white/10 p-3.5">
            <label className="block text-xs font-bold text-[#CBD5E1] mb-2.5">
              Logo / Foto Profil
            </label>
            <div className="flex items-center gap-3.5">
              <div className="shrink-0 rounded-xl p-0.5 bg-gradient-to-br from-[#3B82F6] to-[#22D3EE]">
                <div className="rounded-[10px] bg-[#060F29] overflow-hidden">
                  <BrandMark src={form.logoSrc} size={56} className="block" />
                </div>
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        void handleFileChange(file);
                      }
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FACC15] text-[#09132E] text-xs font-extrabold hover:brightness-105 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{uploading ? 'Memproses...' : 'Upload Logo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, logoSrc: DEFAULT_LOGO_SRC }))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#163370] border border-white/15 text-xs font-semibold text-white hover:bg-[#1E408C] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Default</span>
                  </button>
                </div>

                <input
                  type="text"
                  value={form.logoSrc.startsWith('data:') ? '' : form.logoSrc}
                  onChange={(e) => setForm((prev) => ({ ...prev, logoSrc: e.target.value }))}
                  placeholder="Atau tempel URL gambar logo (https://...)"
                  className="editor-input"
                />
              </div>
            </div>
            {uploadError && <p className="mt-2 text-xs text-rose-300">{uploadError}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Nama Tampilan
              </label>
              <input
                type="text"
                value={form.displayName}
                onChange={(e) => setForm((prev) => ({ ...prev, displayName: e.target.value }))}
                className="editor-input"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Username
              </label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
                className="editor-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Headline Bagian 1 (Putih)
              </label>
              <input
                type="text"
                value={form.headlinePrefix}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, headlinePrefix: e.target.value }))
                }
                className="editor-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Headline Bagian 2 (Emas)
              </label>
              <input
                type="text"
                value={form.headlineHighlight}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, headlineHighlight: e.target.value }))
                }
                className="editor-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
              Subjudul / Deskripsi Singkat
            </label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
              className="editor-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
                Badge Atas
              </label>
              <input
                type="text"
                value={form.badgeText}
                onChange={(e) => setForm((prev) => ({ ...prev, badgeText: e.target.value }))}
                className="editor-input"
              />
            </div>

            <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#091536] border border-white/15 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.verified}
                onChange={(e) => setForm((prev) => ({ ...prev, verified: e.target.checked }))}
                className="accent-[#3B82F6] w-4 h-4"
              />
              <span className="text-xs font-semibold text-white">Centang Biru Verified</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#CBD5E1] mb-1">
              Teks Footer Copyright
            </label>
            <input
              type="text"
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              className="editor-input"
            />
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
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
