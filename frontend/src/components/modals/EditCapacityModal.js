import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HardDrive, X, Check } from 'lucide-react';
import { formatGB, formatPercent } from '../../utils/formatters';

const PRESET_CAPACITIES_GB = [5, 10, 20, 50, 100, 250];

function EditCapacityModal({
  isOpen,
  onClose,
  currentCapacityGB,
  actualUsedGB = 0,
  onSave,
  saving = false,
}) {
  const [inputValue, setInputValue] = useState(String(currentCapacityGB || 10));
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setInputValue(String(currentCapacityGB || 10));
      setValidationError('');
    }
  }, [isOpen, currentCapacityGB]);

  const parsedValue = Number(inputValue);
  const isValid =
    inputValue !== '' &&
    Number.isFinite(parsedValue) &&
    parsedValue >= 0.01 &&
    parsedValue <= 1000000;

  const previewRemainingGB = isValid ? Math.max(0, parsedValue - actualUsedGB) : 0;
  const previewUsagePercent = isValid ? (actualUsedGB / parsedValue) * 100 : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!isValid) {
      setValidationError('Enter a valid storage limit between 0.01 GB and 1,000,000 GB.');
      return;
    }

    try {
      setValidationError('');
      await onSave(parsedValue);
      onClose();
    } catch (err) {
      setValidationError(err.message || 'Failed to update storage limit.');
    }
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="atlas-card relative z-10 w-full max-w-lg overflow-hidden p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-atlas-forest dark:text-atlas-green">
                  <HardDrive className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-atlas-midnight dark:text-white">
                    Edit Storage Capacity Limit
                  </h2>
                  <p className="text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
                    Independent display limit for utilization tracking. Does not alter MongoDB Atlas billing.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
                  Quick Presets
                </label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {PRESET_CAPACITIES_GB.map((preset) => {
                    const active = Number(inputValue) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setInputValue(String(preset));
                          setValidationError('');
                        }}
                        className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                          active
                            ? 'border-atlas-forest bg-emerald-500/15 text-atlas-forest dark:border-atlas-green dark:text-atlas-green'
                            : 'border-atlas-borderLight text-slate-600 hover:bg-slate-50 dark:border-atlas-borderDark dark:text-slate-300 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        {preset} GB
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="capacity-gb-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark"
                >
                  Custom Total Capacity (GB)
                </label>
                <div className="relative">
                  <input
                    id="capacity-gb-input"
                    type="number"
                    step="any"
                    min="0.01"
                    max="1000000"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="e.g. 10"
                    className="atlas-input pr-12 font-mono text-base font-semibold"
                    autoFocus
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-atlas-mutedLight dark:text-atlas-mutedDark">
                    GB
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-atlas-borderLight bg-slate-50/70 p-4 dark:border-atlas-borderDark dark:bg-atlas-midnight/70">
                <p className="text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
                  Live Calculation Preview
                </p>
                <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-[11px] text-atlas-mutedLight dark:text-atlas-mutedDark">
                      Actual MongoDB Used
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-atlas-midnight dark:text-white">
                      {formatGB(actualUsedGB)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-atlas-mutedLight dark:text-atlas-mutedDark">
                      Remaining Storage
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-atlas-forest dark:text-atlas-green">
                      {isValid ? formatGB(previewRemainingGB) : '--'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-atlas-mutedLight dark:text-atlas-mutedDark">
                      Projected Usage
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-atlas-midnight dark:text-white">
                      {isValid ? formatPercent(previewUsagePercent, 2) : '--'}
                    </p>
                  </div>
                </div>
              </div>

              {validationError ? (
                <p className="text-xs font-medium text-rose-500">{validationError}</p>
              ) : null}

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="atlas-btn-secondary"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="atlas-btn-primary"
                  disabled={saving || !isValid}
                >
                  <Check className="h-4 w-4" />
                  {saving ? 'Saving Limit...' : 'Save Storage Limit'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export default EditCapacityModal;
