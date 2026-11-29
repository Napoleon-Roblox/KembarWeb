import { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Cloud,
  CloudOff,
  Copy,
  Download,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Upload,
  UserCog,
} from 'lucide-react';
import type { SyncStatus } from '../hooks/useSiteConfig';
import type { SiteConfig } from '../types/links';

interface EditorToolbarProps {
  editMode: boolean;
  storageWarning: string | null;
  dbConfigured: boolean | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  config: SiteConfig;
  onForceSync: () => void;
  onLockAndExit: () => void;
  onOpenAddCard: () => void;
  onOpenEditProfile: () => void;
  onImportConfig: (imported: SiteConfig) => void;
  onResetAll: () => void;
}

function buildSiteConfigTs(config: SiteConfig): string {
  const json = JSON.stringify(config, null, 2);
  return `import type { SiteConfig } from '../types/links';\n\nexport const DEFAULT_LOGO_SRC = '/napoleon-logo.png';\n\nexport const siteConfig: SiteConfig = ${json};\n`;
}

export function EditorToolbar({
  editMode,
  storageWarning,
  dbConfigured,
  syncStatus,
  syncError,
  config,
  onForceSync,
  onLockAndExit,
  onOpenAddCard,
  onOpenEditProfile,
  onImportConfig,
  onResetAll,
}: EditorToolbarProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  if (!editMode) {
    return null;
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kembar-linkinbio-config.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyTsConfig = async () => {
    try {
      await navigator.clipboard.writeText(buildSiteConfigTs(config));
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteConfig;
      if (!parsed || !parsed.profile || !Array.isArray(parsed.links)) {
        setImportError('Format file JSON tidak sesuai.');
        return;
      }
      setImportError(null);
      onImportConfig(parsed);
    } catch {
      setImportError('Gagal membaca file JSON.');
    }
  };

  return (
    <div className="royal-panel rounded-2xl p-3 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddCard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FACC15] text-[#09132E] text-xs font-extrabold hover:brightness-105 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Card</span>
          </button>

          <button
            type="button"
            onClick={onOpenEditProfile}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#163370] border border-[#60A5FA]/40 text-xs font-semibold text-white hover:bg-[#1E408C] cursor-pointer"
          >
            <UserCog className="w-3.5 h-3.5 text-[#67E8F9]" aria-hidden="true" />
            <span>Profil &amp; Logo</span>
          </button>

          <button
            type="button"
            onClick={onForceSync}
            disabled={syncStatus === 'saving'}
            title="Simpan seluruh konfigurasi saat ini ke Supabase"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E4A3E] border border-[#10B981]/50 text-xs font-bold text-[#6EE7B7] hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            {syncStatus === 'saving' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{syncStatus === 'saving' ? 'Menyimpan...' : 'Simpan ke Supabase'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopyTsConfig()}
            title="Salin kode siteConfig.ts sebagai cadangan"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#091536] border border-white/15 text-xs font-medium text-[#CBD5E1] hover:text-[#67E8F9] cursor-pointer"
          >
            {copiedCode ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                <span className="text-[#6EE7B7]">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Salin Config</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExport}
            title="Export konfigurasi ke JSON"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#091536] border border-white/15 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleImportFile(file);
              }
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            title="Import konfigurasi dari JSON"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#091536] border border-white/15 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Import</span>
          </button>

          {confirmReset ? (
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              onMouseLeave={() => setConfirmReset(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-500 cursor-pointer"
            >
              <span>Yakin Reset?</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              title="Kembalikan ke pengaturan awal"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#091536] border border-white/15 text-xs font-medium text-[#CBD5E1] hover:text-rose-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLockAndExit}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#10B981] text-[#05211C] text-xs font-extrabold hover:brightness-105 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kunci &amp; Selesai</span>
          </button>
        </div>
      </div>

      {/* Live cloud sync status bar */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5">
          {syncStatus === 'saving' ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#67E8F9]" aria-hidden="true" />
              <span className="text-[#67E8F9] font-medium">Menyimpan ke Supabase...</span>
            </>
          ) : syncStatus === 'saved' ? (
            <>
              <Cloud className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
              <span className="text-[#6EE7B7] font-medium">
                Tersimpan permanen di Supabase (semua pengunjung melihat versi ini).
              </span>
            </>
          ) : syncStatus === 'error' ? (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="text-amber-300 font-medium">{syncError}</span>
              <button
                type="button"
                onClick={onForceSync}
                className="underline text-white hover:text-[#FACC15] ml-1 cursor-pointer"
              >
                Coba lagi
              </button>
            </>
          ) : dbConfigured === false ? (
            <>
              <CloudOff className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span className="text-amber-200/90">
                Supabase belum terhubung — isi SUPABASE_URL &amp; SUPABASE_SERVICE_ROLE_KEY di Vercel agar tersimpan permanen.
              </span>
            </>
          ) : (
            <>
              <Cloud className="w-3.5 h-3.5 text-[#93A8CE]" aria-hidden="true" />
              <span className="text-[#93A8CE]">
                Mode Admin aktif — setiap perubahan otomatis tersimpan ke Supabase.
              </span>
            </>
          )}
        </div>
      </div>

      {(storageWarning || importError) && (
        <p className="mt-1.5 text-[11px] font-medium text-amber-300">
          {importError ?? storageWarning}
        </p>
      )}
    </div>
  );
}
