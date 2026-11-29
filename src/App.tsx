import { useCallback, useEffect, useState } from 'react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { EditorToolbar } from './components/EditorToolbar';
import { Footer } from './components/Footer';
import { LinkCard } from './components/LinkCard';
import { LinkEditorModal } from './components/LinkEditorModal';
import { ProfileEditorModal } from './components/ProfileEditorModal';
import { ProfileHeader } from './components/ProfileHeader';
import {
  clearAdminUrlTrigger,
  clearStoredAdminToken,
  getStoredAdminToken,
  hasAdminUrlTrigger,
  storeAdminToken,
} from './config/adminConfig';
import { useSiteConfig } from './hooks/useSiteConfig';
import type { LinkItem } from './types/links';
import { readLogoFileAsDataUrl } from './utils/imageUpload';

export function App() {
  const [adminToken, setAdminToken] = useState<string | null>(getStoredAdminToken);
  const [editMode, setEditMode] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [linkModalState, setLinkModalState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    item?: LinkItem;
  }>({ open: false, mode: 'create' });

  const handleAuthExpired = useCallback(() => {
    clearStoredAdminToken();
    setAdminToken(null);
    setEditMode(false);
    setAuthModalOpen(true);
  }, []);

  const {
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
  } = useSiteConfig(adminToken, handleAuthExpired);

  const isAdminUnlocked = Boolean(adminToken);

  // Open admin unlock only via ?admin / ?edit URL trigger or Ctrl+Shift+E shortcut
  useEffect(() => {
    if (hasAdminUrlTrigger()) {
      if (isAdminUnlocked) {
        setEditMode(true);
      } else {
        setAuthModalOpen(true);
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (isAdminUnlocked) {
          setEditMode((prev) => !prev);
        } else {
          setAuthModalOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdminUnlocked]);

  const handleAdminUnlock = (token: string) => {
    storeAdminToken(token);
    setAdminToken(token);
    setEditMode(true);
    setAuthModalOpen(false);
  };

  const handleLockAndExit = () => {
    clearStoredAdminToken();
    setAdminToken(null);
    setEditMode(false);
    setProfileModalOpen(false);
    setLinkModalState({ open: false, mode: 'create' });
    clearAdminUrlTrigger();
  };

  const handleQuickLogoSelect = async (file: File) => {
    if (!isAdminUnlocked) return;
    try {
      const dataUrl = await readLogoFileAsDataUrl(file);
      updateProfile({ logoSrc: dataUrl });
    } catch {
      // Fallback handled inside ProfileEditorModal if user needs validation feedback
    }
  };

  return (
    <div className="relative min-h-dvh w-full flex flex-col justify-center">
      {/* Royal midnight-blue ambient backdrop */}
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-glow-top" />
        <div className="ambient-glow-bottom" />
      </div>

      {/* Centered vertical link-in-bio container */}
      <div className="relative z-10 mx-auto w-full max-w-[540px] px-4 sm:px-5 py-8 sm:py-10">
        <EditorToolbar
          editMode={isAdminUnlocked && editMode}
          storageWarning={storageWarning}
          dbConfigured={dbConfigured}
          syncStatus={syncStatus}
          syncError={syncError}
          config={config}
          onForceSync={forceSync}
          onLockAndExit={handleLockAndExit}
          onOpenAddCard={() => setLinkModalState({ open: true, mode: 'create' })}
          onOpenEditProfile={() => setProfileModalOpen(true)}
          onImportConfig={importConfig}
          onResetAll={resetAll}
        />

        <ProfileHeader
          profile={config.profile}
          editMode={isAdminUnlocked && editMode}
          onEditProfile={() => setProfileModalOpen(true)}
          onQuickLogoSelect={(file) => void handleQuickLogoSelect(file)}
        />

        <main aria-label="Daftar link" className="flex flex-col gap-3">
          {config.links.length === 0 ? (
            <div className="royal-panel rounded-2xl p-6 text-center">
              <p className="text-sm font-semibold text-white">Belum ada card.</p>
            </div>
          ) : (
            config.links.map((item, index) => (
              <LinkCard
                key={item.id}
                item={item}
                index={index}
                logoSrc={config.profile.logoSrc}
                editMode={isAdminUnlocked && editMode}
                isFirst={index === 0}
                isLast={index === config.links.length - 1}
                onEdit={(selected) =>
                  setLinkModalState({ open: true, mode: 'edit', item: selected })
                }
                onDelete={deleteLink}
                onMoveUp={(i) => moveLink(i, 'up')}
                onMoveDown={(i) => moveLink(i, 'down')}
              />
            ))
          )}
        </main>

        <Footer copyright={config.copyright} />
      </div>

      {authModalOpen && (
        <AdminAuthModal
          onSuccess={handleAdminUnlock}
          onClose={() => {
            setAuthModalOpen(false);
            clearAdminUrlTrigger();
          }}
        />
      )}

      {isAdminUnlocked && profileModalOpen && (
        <ProfileEditorModal
          profile={config.profile}
          copyright={config.copyright}
          onSave={(nextProfile, nextCopyright) => {
            updateProfile(nextProfile);
            updateCopyright(nextCopyright);
          }}
          onClose={() => setProfileModalOpen(false)}
        />
      )}

      {isAdminUnlocked && linkModalState.open && (
        <LinkEditorModal
          mode={linkModalState.mode}
          initialItem={linkModalState.item}
          logoSrc={config.profile.logoSrc}
          onSave={(data, existingId) => {
            if (linkModalState.mode === 'edit' && existingId) {
              updateLink(existingId, data);
            } else {
              addLink(data);
            }
          }}
          onClose={() => setLinkModalState({ open: false, mode: 'create' })}
        />
      )}
    </div>
  );
}

export default App;
