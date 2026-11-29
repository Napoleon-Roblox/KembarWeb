import { useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';

interface AdminAuthModalProps {
  onSuccess: (token: string) => void;
  onClose: () => void;
}

interface VerifyAdminResponse {
  ok?: boolean;
  token?: string;
  error?: string;
}

export function AdminAuthModal({ onSuccess, onClose }: AdminAuthModalProps) {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || submitting) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/verify-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await response.json()) as VerifyAdminResponse;

      if (response.ok && data.ok && data.token) {
        onSuccess(data.token);
        return;
      }

      setError(data.error || 'Kode akses salah.');
    } catch {
      setError('Gagal terhubung ke server verifikasi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
    >
      <div className="royal-panel w-full max-w-[380px] rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15]">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2 id="admin-auth-title" className="text-base font-extrabold text-white">
              Akses Admin
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog admin"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#091536] border border-white/15 text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-[#93A8CE] mb-3.5">
          Masukkan kode akses admin untuk mengedit logo, profil, dan daftar card secara live.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
          <div className="relative">
            <input
              type={showPasscode ? 'text' : 'password'}
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Masukkan kode akses..."
              autoFocus
              className="editor-input pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPasscode((prev) => !prev)}
              aria-label={showPasscode ? 'Sembunyikan kode' : 'Lihat kode'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-[#93A8CE] hover:text-white cursor-pointer"
            >
              {showPasscode ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {error && <p className="text-xs font-medium text-rose-400">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-[#091536] border border-white/15 text-xs font-semibold text-[#CBD5E1] hover:text-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-[#FACC15] text-[#09132E] text-xs font-extrabold hover:brightness-105 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Memeriksa...' : 'Buka Editor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
