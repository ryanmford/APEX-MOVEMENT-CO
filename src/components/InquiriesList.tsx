import React from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { INQUIRY_CHANNELS } from '../data';
import { useAppContext } from '../contexts/AppContext';

export function InquiriesList() {
  const { trackUrl } = useAppContext();

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        Route your inquiry directly to the right Apex team below. Past commercial &amp; athletic
        credits include ESPN, HP, K-Swiss, and 25+ national &amp; world champions.
      </p>
      <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] divide-y divide-zinc-200 dark:divide-white/[0.08] overflow-hidden">
        {INQUIRY_CHANNELS.map((channel, idx) => {
          const isMailto = channel.href.startsWith('mailto:');
          const openNewTab = channel.external && !isMailto;
          const resolvedHref = isMailto
            ? channel.href
            : trackUrl(channel.href, {
                placement: `inquiries_row_${idx + 1}`,
                campaign: 'inquiries_modal',
              });

          return (
            <a
              key={channel.title}
              href={resolvedHref}
              target={openNewTab ? '_blank' : undefined}
              rel={openNewTab ? 'noopener noreferrer' : undefined}
              className="group py-3.5 px-3.5 min-h-[56px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <div className="space-y-0.5 pr-2">
                <div className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                  {channel.title}
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {channel.detail}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white whitespace-nowrap shrink-0">
                <span>{channel.ctaLabel}</span>
                {isMailto ? (
                  <Mail
                    className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                )}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
