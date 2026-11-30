import React from 'react';

const STATUS_STYLES = {
  healthy: {
    dot: 'bg-atlas-green',
    pill: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-atlas-green',
    label: 'Healthy',
  },
  warning: {
    dot: 'bg-amber-400',
    pill: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    label: 'Warning',
  },
  critical: {
    dot: 'bg-orange-500',
    pill: 'border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300',
    label: 'Critical',
  },
  exceeded: {
    dot: 'bg-rose-500',
    pill: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    label: 'Limit Exceeded',
  },
  disconnected: {
    dot: 'bg-rose-500',
    pill: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    label: 'Disconnected',
  },
};

function StatusBadge({ status = 'healthy', customLabel }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.healthy;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {customLabel || style.label}
    </span>
  );
}

export default StatusBadge;
