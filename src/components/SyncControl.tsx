import React, { useEffect, useState } from 'react';
import { Cloud, CloudOff, RefreshCw } from 'lucide-react';
import { db } from '../db/dexie';
import {
  getSupabaseClient,
  isSupabaseConfigured,
  syncWithSupabase,
} from '../sync/supabaseSync';

type CloudState = 'disabled' | 'signed-out' | 'syncing' | 'synced' | 'error';

export const SyncControl: React.FC = () => {
  const [cloudState, setCloudState] = useState<CloudState>(
    isSupabaseConfigured ? 'signed-out' : 'disabled',
  );
  const [email, setEmail] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    void client.auth.getUser().then(({ data }) => {
      if (data.user) {
        setCloudState('syncing');
        void syncWithSupabase(db)
          .then(() => setCloudState('synced'))
          .catch(() => setCloudState('error'));
      }
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setCloudState('syncing');
        void syncWithSupabase(db)
          .then(() => setCloudState('synced'))
          .catch(() => setCloudState('error'));
      } else {
        setCloudState('signed-out');
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <span
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
        title="Cloud sync disabled (no Supabase keys configured). All data is saved locally."
        data-testid="sync-status-badge"
      >
        <CloudOff className="w-3.5 h-3.5" />
        Local Only
      </span>
    );
  }

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabaseClient();
    if (!client || !email.trim()) return;
    const { error } = await client.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.href },
    });
    setNotice(error ? error.message : 'Magic link sent! Check your email.');
  };

  const handleManualSync = async () => {
    setCloudState('syncing');
    try {
      await syncWithSupabase(db);
      setCloudState('synced');
    } catch {
      setCloudState('error');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() =>
          cloudState === 'synced' || cloudState === 'error'
            ? void handleManualSync()
            : setModalOpen(true)
        }
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
        data-testid="sync-status-badge"
      >
        {cloudState === 'syncing' ? (
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Cloud className="w-3.5 h-3.5" />
        )}
        {cloudState === 'signed-out' && 'Sign in to Sync'}
        {cloudState === 'syncing' && 'Syncing...'}
        {cloudState === 'synced' && 'Cloud Synced'}
        {cloudState === 'error' && 'Sync Retry'}
      </button>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cloud sync sign in"
            className="w-full max-w-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"
          >
            <h2 className="font-bold text-base">Optional Cloud Sync</h2>
            <p className="text-xs text-slate-500">
              Sign in with an email magic link to sync your attendance across devices.
            </p>
            <form onSubmit={handleMagicLink} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
              />
              {notice && <p className="text-xs text-indigo-600">{notice}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                >
                  Send Magic Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
