import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Lock,
  RefreshCw,
  Save,
  Share2,
  Shield,
} from 'lucide-react';
import { useStorage } from '../context/StorageContext';

function ToggleRow({ id, label, description, checked, onChange }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-atlas-borderLight p-3.5 transition hover:bg-slate-50/70 dark:border-atlas-borderDark dark:hover:bg-atlas-slate/40"
    >
      <div>
        <p className="text-sm font-semibold text-atlas-midnight dark:text-white">
          {label}
        </p>
        <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
          {description}
        </p>
      </div>

      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-atlas-forest accent-atlas-green focus:ring-atlas-green"
      />
    </label>
  );
}

function SharingSettingsPage() {
  const { config, saving, saveConfig, regenerateShareUrl } = useStorage();

  const [formState, setFormState] = useState({
    refreshIntervalSeconds: config.refreshIntervalSeconds || 30,
    warningThresholdPercent: config.warningThresholdPercent || 75,
    criticalThresholdPercent: config.criticalThresholdPercent || 90,
    publicShare: {
      enabled: Boolean(config.publicShare && config.publicShare.enabled),
      displayTitle:
        (config.publicShare && config.publicShare.displayTitle) ||
        'MongoDB Storage Analytics',
      showDatabaseName: Boolean(
        config.publicShare && config.publicShare.showDatabaseName
      ),
      showCollectionBreakdown:
        config.publicShare && config.publicShare.showCollectionBreakdown !== undefined
          ? config.publicShare.showCollectionBreakdown
          : true,
      showDocumentCounts:
        config.publicShare && config.publicShare.showDocumentCounts !== undefined
          ? config.publicShare.showDocumentCounts
          : true,
      showIndexStorage:
        config.publicShare && config.publicShare.showIndexStorage !== undefined
          ? config.publicShare.showIndexStorage
          : true,
      showStorageCharts:
        config.publicShare && config.publicShare.showStorageCharts !== undefined
          ? config.publicShare.showStorageCharts
          : true,
    },
  });

  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    setFormState({
      refreshIntervalSeconds: config.refreshIntervalSeconds || 30,
      warningThresholdPercent: config.warningThresholdPercent || 75,
      criticalThresholdPercent: config.criticalThresholdPercent || 90,
      publicShare: {
        enabled: Boolean(config.publicShare && config.publicShare.enabled),
        displayTitle:
          (config.publicShare && config.publicShare.displayTitle) ||
          'MongoDB Storage Analytics',
        showDatabaseName: Boolean(
          config.publicShare && config.publicShare.showDatabaseName
        ),
        showCollectionBreakdown:
          config.publicShare && config.publicShare.showCollectionBreakdown !== undefined
            ? config.publicShare.showCollectionBreakdown
            : true,
        showDocumentCounts:
          config.publicShare && config.publicShare.showDocumentCounts !== undefined
            ? config.publicShare.showDocumentCounts
            : true,
        showIndexStorage:
          config.publicShare && config.publicShare.showIndexStorage !== undefined
            ? config.publicShare.showIndexStorage
            : true,
        showStorageCharts:
          config.publicShare && config.publicShare.showStorageCharts !== undefined
            ? config.publicShare.showStorageCharts
            : true,
      },
    });
  }, [config]);

  const token = config.publicShare ? config.publicShare.token : '';
  const shareUrl = token ? `${window.location.origin}/public/${token}` : '';

  function updateShareField(field, value) {
    setFormState((prev) => ({
      ...prev,
      publicShare: {
        ...prev.publicShare,
        [field]: value,
      },
    }));
  }

  async function handleSaveSettings(event) {
    event.preventDefault();
    setFeedback({ type: '', message: '' });
    try {
      await saveConfig(formState);
      setFeedback({
        type: 'success',
        message: 'Public sharing visibility and monitoring settings saved.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to save settings.',
      });
    }
  }

  async function handleRegenerateToken() {
    setFeedback({ type: '', message: '' });
    try {
      await regenerateShareUrl();
      setFeedback({
        type: 'success',
        message: 'Generated a new public link. Any previous shared URL is now revoked.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to regenerate share token.',
      });
    }
  }

  async function handleCopyUrl() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_err) {
      // Fallback ignored if clipboard blocked
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-atlas-midnight dark:text-white">
          Client Sharing & Settings
        </h1>
        <p className="mt-1 text-sm text-atlas-mutedLight dark:text-atlas-mutedDark">
          Generate a read-only public URL for clients without exposing MongoDB Atlas credentials or admin controls
        </p>
      </div>

      {feedback.message ? (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-atlas-green'
              : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <form onSubmit={handleSaveSettings} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Share Link & Visibility Controls */}
        <div className="space-y-6 lg:col-span-2">
          <div className="atlas-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-atlas-forest dark:text-atlas-green">
                  <Share2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-atlas-midnight dark:text-white">
                    Public Read-Only Client Dashboard
                  </h2>
                  <p className="text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
                    Clients only see rate-limited, sanitized storage metrics you allow below
                  </p>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-atlas-borderLight px-3 py-1.5 text-xs font-semibold dark:border-atlas-borderDark">
                <input
                  type="checkbox"
                  checked={formState.publicShare.enabled}
                  onChange={(e) => updateShareField('enabled', e.target.checked)}
                  className="h-4 w-4 accent-atlas-green"
                />
                <span>{formState.publicShare.enabled ? 'Sharing Enabled' : 'Sharing Disabled'}</span>
              </label>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="public-display-title"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark"
                >
                  Client Dashboard Title
                </label>
                <input
                  id="public-display-title"
                  type="text"
                  maxLength={120}
                  value={formState.publicShare.displayTitle}
                  onChange={(e) => updateShareField('displayTitle', e.target.value)}
                  placeholder="e.g. Production Cluster Storage"
                  className="atlas-input"
                />
              </div>

              {shareUrl && config.publicShare && config.publicShare.enabled ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-atlas-forest dark:text-atlas-green">
                    Shareable Client URL
                  </p>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      className="atlas-input font-mono text-xs"
                    />
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="atlas-btn-secondary text-xs"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-atlas-green" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>

                      <a
                        href={`/public/${token}`}
                        target="_blank"
                        rel="noreferrer"
                        className="atlas-btn-secondary text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open</span>
                      </a>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
                    <span>Clients cannot edit limits, view credentials, or access admin routes.</span>
                    <button
                      type="button"
                      onClick={handleRegenerateToken}
                      disabled={saving}
                      className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline dark:text-rose-400"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Regenerate URL
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-atlas-borderLight p-4 text-xs text-atlas-mutedLight dark:border-atlas-borderDark dark:text-atlas-mutedDark">
                  Enable sharing and click <strong>Save Settings</strong> (or click{' '}
                  <button
                    type="button"
                    onClick={handleRegenerateToken}
                    className="font-semibold text-atlas-forest underline dark:text-atlas-green"
                  >
                    Generate Share URL
                  </button>
                  ) to create a secure client dashboard link.
                </div>
              )}
            </div>
          </div>

          <div className="atlas-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Eye className="h-4 w-4 text-atlas-forest dark:text-atlas-green" />
              <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
                Exposed Public Analytics Controls
              </h3>
            </div>

            <div className="space-y-3">
              <ToggleRow
                id="toggle-show-db-name"
                label="Expose Database Name"
                description="Show the actual MongoDB database name instead of a generic label."
                checked={formState.publicShare.showDatabaseName}
                onChange={(val) => updateShareField('showDatabaseName', val)}
              />
              <ToggleRow
                id="toggle-show-charts"
                label="Show Storage Utilization Charts"
                description="Include the radial capacity gauge and storage distribution pie chart."
                checked={formState.publicShare.showStorageCharts}
                onChange={(val) => updateShareField('showStorageCharts', val)}
              />
              <ToggleRow
                id="toggle-show-collections"
                label="Show Collection Breakdown"
                description="Expose collection names and per-collection storage consumption."
                checked={formState.publicShare.showCollectionBreakdown}
                onChange={(val) => updateShareField('showCollectionBreakdown', val)}
              />
              <ToggleRow
                id="toggle-show-docs"
                label="Show Document Counts"
                description="Include document counts and average object sizes in public telemetry."
                checked={formState.publicShare.showDocumentCounts}
                onChange={(val) => updateShareField('showDocumentCounts', val)}
              />
              <ToggleRow
                id="toggle-show-indexes"
                label="Show Index Storage Metrics"
                description="Display index storage consumption and index counts."
                checked={formState.publicShare.showIndexStorage}
                onChange={(val) => updateShareField('showIndexStorage', val)}
              />
            </div>
          </div>
        </div>

        {/* Monitoring & Security Summary */}
        <div className="space-y-6">
          <div className="atlas-card p-6">
            <h3 className="text-base font-bold text-atlas-midnight dark:text-white">
              Monitoring Preferences
            </h3>
            <p className="mt-0.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
              Configure polling frequency and alert thresholds
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="refresh-interval-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark"
                >
                  Auto-Refresh Interval (Seconds)
                </label>
                <input
                  id="refresh-interval-input"
                  type="number"
                  min={5}
                  max={3600}
                  value={formState.refreshIntervalSeconds}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      refreshIntervalSeconds: Number(e.target.value),
                    }))
                  }
                  className="atlas-input font-mono"
                />
              </div>

              <div>
                <label
                  htmlFor="warning-threshold-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark"
                >
                  Warning Threshold (%)
                </label>
                <input
                  id="warning-threshold-input"
                  type="number"
                  min={1}
                  max={98}
                  value={formState.warningThresholdPercent}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      warningThresholdPercent: Number(e.target.value),
                    }))
                  }
                  className="atlas-input font-mono"
                />
              </div>

              <div>
                <label
                  htmlFor="critical-threshold-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark"
                >
                  Critical Threshold (%)
                </label>
                <input
                  id="critical-threshold-input"
                  type="number"
                  min={2}
                  max={100}
                  value={formState.criticalThresholdPercent}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      criticalThresholdPercent: Number(e.target.value),
                    }))
                  }
                  className="atlas-input font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="atlas-btn-primary mt-2 w-full"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving Settings...' : 'Save Settings'}
              </button>
            </div>
          </div>

          <div className="atlas-card p-6">
            <div className="flex items-center gap-2 text-atlas-forest dark:text-atlas-green">
              <Shield className="h-4 w-4" />
              <h3 className="text-sm font-bold text-atlas-midnight dark:text-white">
                Security Guarantees
              </h3>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-atlas-green" />
                <span>MongoDB connection URIs and passwords reside strictly in server `.env`.</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-atlas-green" />
                <span>Public endpoints are rate-limited and strip hidden fields before responding.</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-atlas-green" />
                <span>Clients have zero access to capacity editing, settings, or database writes.</span>
              </li>
            </ul>
          </div>
        </div>
      </form>
    </div>
  );
}

export default SharingSettingsPage;
