import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { CONFIG, COPYRIGHT_YEAR } from '../data';
import { SITE_ORIGIN } from '../lib/urls';
import { preloadCoachRoute } from '../lib/route-preload';
import { ModalShell } from './ModalShell';
import { InquiriesList } from './InquiriesList';
import { SocialIcon } from './BrandIcons';
import type { GlobalModalType } from '../types';

const MODAL_CONTENT: Record<GlobalModalType, { title: string; body: React.ReactNode }> = {
  about: {
    title: 'About Apex Movement',
    body: (
      <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        <p>Apex Movement is a parkour coaching collective founded in Denver, Colorado in 2009.</p>
        <p>
          The ecosystem connects systematic movement education, USPK-accredited coaching
          certifications, and open global progression platforms across Apex Parkour World, Apex
          Speed Run, and Apex Skill Run.
        </p>
        <p>Real environments. Measurable standards. Long-term mastery.</p>
      </div>
    ),
  },
  inquiries: {
    title: 'Projects, Media, & Inquiries',
    body: <InquiriesList />,
  },
  privacy: {
    title: 'Privacy Policy',
    body: (
      <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        <p>Apex Movement does not sell personal data or run invasive ad trackers on this site.</p>
        <p>
          Your Light/Dark theme preference is stored locally in your browser. External services
          linked from this hub—including Skool, Calendly, Substack, and the Apex merchandise
          store—are governed by their own privacy policies.
        </p>
      </div>
    ),
  },
  terms: {
    title: 'Terms & Assumption of Risk',
    body: (
      <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        <p className="font-semibold text-red-600 dark:text-red-400">
          Parkour is an inherently dangerous physical activity.
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Dynamic environments:</strong> Outdoor surfaces and structures change constantly
            due to weather, wear, and maintenance.
          </li>
          <li>
            <strong>Personal responsibility:</strong> You are 100% responsible for checking
            surfaces, testing structures, and assessing your capability before attempting any
            movement or protocol.
          </li>
          <li>
            <strong>Assumption of risk:</strong> Educational content is for informational purposes.
            You assume all risk of injury or property damage; Apex Movement and its coaches are not
            liable for injuries or legal consequences.
          </li>
          <li>
            <strong>Respect spaces:</strong> Do not trespass on private property and respect
            pedestrians and public infrastructure.
          </li>
        </ul>
      </div>
    ),
  },
};

export const Footer = React.memo(function Footer() {
  const { activeModal, openModal, closeModal, trackUrl } = useAppContext();
  const { pathname } = useLocation();

  const sisterLinks = [
    {
      label: 'Apex Parkour World',
      href: trackUrl(CONFIG.links.apw, {
        includeTheme: true,
        placement: 'footer_apw',
        campaign: 'ecosystem_footer',
      }),
    },
    {
      label: 'Apex Speed Run',
      href: trackUrl(CONFIG.links.speedRun, {
        includeTheme: true,
        placement: 'footer_speed',
        campaign: 'ecosystem_footer',
      }),
    },
    {
      label: 'Apex Skill Run',
      href: trackUrl(CONFIG.links.skillRun, {
        includeTheme: true,
        placement: 'footer_skill',
        campaign: 'ecosystem_footer',
      }),
    },
    {
      label: 'Apex Parkour Skool',
      href: trackUrl(CONFIG.skoolLink, {
        placement: 'footer_skool',
        campaign: 'parkour_skool',
      }),
    },
    {
      label: 'Apex Denver',
      href: trackUrl(CONFIG.links.denver, {
        placement: 'footer_denver',
        campaign: 'apex_denver',
      }),
    },
  ];

  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const shareUrl = activeModal ? `${SITE_ORIGIN}${normalizedPath}?modal=${activeModal}` : undefined;

  return (
    <>
      <footer
        id="footer"
        className="w-full border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#070709] text-zinc-600 dark:text-zinc-400 pt-12 pb-[calc(3rem+var(--safe-bottom))] px-4 sm:px-6 transition-colors duration-200"
      >
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-2">
              <div className="font-display text-sm font-bold uppercase tracking-tight text-zinc-950 dark:text-white">
                {CONFIG.brand}
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                {sisterLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[44px] rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-60" strokeWidth={2.5} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
              <Link
                to="/coach"
                onPointerEnter={preloadCoachRoute}
                onFocus={preloadCoachRoute}
                onTouchStart={preloadCoachRoute}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                Coach
              </Link>
              <a
                href={trackUrl(CONFIG.blogLink, { placement: 'footer_blog', campaign: 'substack' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                Blog
              </a>
              <a
                href={trackUrl(CONFIG.merchLink, { placement: 'footer_merch', campaign: 'merch' })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                Merch
              </a>
              <button
                type="button"
                onClick={() => openModal('inquiries')}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                Inquiries
              </button>
              <button
                type="button"
                onClick={() => openModal('about')}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => openModal('privacy')}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => openModal('terms')}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                Terms &amp; Risk
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-200/80 dark:border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
            <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              {`© ${COPYRIGHT_YEAR} APEX MOVEMENT CO`}
            </span>
            <div className="flex items-center gap-1">
              {CONFIG.socials.map((s) => (
                <a
                  key={s.key}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Apex Movement on ${s.label}`}
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                >
                  <SocialIcon platform={s.key} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      <ModalShell
        isOpen={Boolean(activeModal)}
        onClose={closeModal}
        title={activeModal ? MODAL_CONTENT[activeModal].title : 'Information'}
        shareUrl={shareUrl}
      >
        {activeModal && MODAL_CONTENT[activeModal].body}
      </ModalShell>
    </>
  );
});
