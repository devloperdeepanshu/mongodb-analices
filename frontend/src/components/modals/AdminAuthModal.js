import React, { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';

function AdminAuthModal({ isOpen, onUnlock, errorMessage }) {
  const [accessKey, setAccessKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  if (!isOpen) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!accessKey.trim()) {
      setLocalError('Please enter your administrator access key.');
      return;
    }

    setSubmitting(true);
    setLocalError('');
    try {
      await onUnlock(accessKey.trim());
    } catch (err) {
      setLocalError(err.message || 'Invalid administrator access key.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="atlas-card w-full max-w-md p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-atlas-forest dark:text-atlas-green">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-atlas-midnight dark:text-white">
              Admin Console Protected
            </h2>
            <p className="text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
              Enter the `ADMIN_ACCESS_KEY` configured on your backend server.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-access-key"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark"
            >
              Administrator Key
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-access-key"
                type="password"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                placeholder="Enter admin key..."
                className="atlas-input pl-9"
                autoFocus
              />
            </div>
          </div>

          {localError || errorMessage ? (
            <p className="text-xs font-medium text-rose-500">
              {localError || errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="atlas-btn-primary w-full"
          >
            {submitting ? 'Verifying...' : 'Unlock Admin Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminAuthModal;
