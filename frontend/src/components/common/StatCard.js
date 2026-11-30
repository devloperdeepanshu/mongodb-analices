import React from 'react';
import { motion } from 'framer-motion';

function StatCard({
  title,
  value,
  subtitle,
  badge,
  icon: Icon,
  accentColor = 'green',
  action,
  delay = 0,
}) {
  const accentRing = {
    green: 'bg-emerald-500/10 text-atlas-forest dark:text-atlas-green border-emerald-500/20',
    teal: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20',
    amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
    slate: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20',
  }[accentColor] || 'bg-emerald-500/10 text-atlas-forest dark:text-atlas-green border-emerald-500/20';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay }}
      className="atlas-card flex flex-col justify-between p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-atlas-mutedLight dark:text-atlas-mutedDark">
              {title}
            </p>
            {badge}
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tracking-tight text-atlas-midnight dark:text-white sm:text-[26px]">
            {value}
          </p>
        </div>

        {Icon ? (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${accentRing}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-atlas-borderLight/70 pt-3 dark:border-atlas-borderDark/70">
        <p className="truncate text-xs text-atlas-mutedLight dark:text-atlas-mutedDark">
          {subtitle}
        </p>
        {action}
      </div>
    </motion.div>
  );
}

export default StatCard;
