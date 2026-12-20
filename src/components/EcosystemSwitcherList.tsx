import React from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { ECOSYSTEM_APPS } from '../data';
import { ACCENT_LINE } from '../lib/tokens';
import { cn } from '../lib/apex-utils';
import type { TrackUrlOptions } from '../contexts/AppContext';

interface EcosystemSwitcherListProps {
  variant: 'dropdown' | 'drawer';
  trackUrl: (url: string, options?: TrackUrlOptions) => string;
  onSelectCurrent: () => void;
  onSelectExternal: () => void;
}

export const EcosystemSwitcherList = React.memo(function EcosystemSwitcherList({
  variant,
  trackUrl,
  onSelectCurrent,
  onSelectExternal,
}: EcosystemSwitcherListProps) {
  const isDropdown = variant === 'dropdown';
  const placementPrefix = isDropdown ? 'switcher' : 'mobile_switcher';

  return (
    <div className={isDropdown ? undefined : 'space-y-1.5'}>
      {ECOSYSTEM_APPS.map((app) => {
        const href = trackUrl(app.url, {
          includeTheme: app.supportsThemeParam,
          placement: `${placementPrefix}_${app.id}`,
          campaign: 'app_switcher',
        });
        const barClass = app.isCurrent
          ? ACCENT_LINE[app.accent]
          : app.accent === 'neutral'
            ? 'bg-zinc-400 dark:bg-zinc-500'
            : ACCENT_LINE[app.accent];

        if (app.isCurrent) {
          return (
            <button
              key={app.id}
              type="button"
              role={isDropdown ? 'menuitem' : undefined}
              aria-current="page"
              onClick={onSelectCurrent}
              className={cn(
                'w-full min-h-[44px] py-2 rounded-xl border bg-zinc-100/90 dark:bg-white/[0.08] flex items-center justify-between gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2',
                isDropdown
                  ? 'px-2.5 border-zinc-200 dark:border-white/15 focus-visible:ring-zinc-950/30 dark:focus-visible:ring-white/30'
                  : 'px-3 border-zinc-300 dark:border-white/15 focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={cn('w-1 h-4 rounded-full shrink-0', barClass)}
                  aria-hidden="true"
                />
                <span className="font-display text-xs font-bold uppercase tracking-tight text-zinc-950 dark:text-white truncate">
                  {app.name}
                </span>
              </div>
              <Check
                className="w-4 h-4 text-zinc-900 dark:text-white shrink-0"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </button>
          );
        }

        return (
          <a
            key={app.id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            role={isDropdown ? 'menuitem' : undefined}
            onClick={onSelectExternal}
            className={cn(
              'w-full min-h-[44px] py-2 rounded-xl flex items-center justify-between gap-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2',
              isDropdown
                ? 'mt-0.5 px-2.5 hover:bg-zinc-100/80 dark:hover:bg-white/[0.06] focus-visible:ring-zinc-950/30 dark:focus-visible:ring-white/30'
                : 'px-3 border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.03] focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={cn('w-1 h-4 rounded-full shrink-0', barClass)}
                aria-hidden="true"
              />
              <span className="font-display text-xs font-bold uppercase tracking-tight text-zinc-950 dark:text-white truncate">
                {app.name}
              </span>
            </div>
            <ArrowUpRight
              className={cn(
                'w-3.5 h-3.5 shrink-0',
                isDropdown ? 'text-zinc-400' : 'opacity-50',
              )}
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </a>
        );
      })}
    </div>
  );
});
