'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Croissant,
  Facebook,
  Instagram,
  MessageCircle,
  Navigation,
  Phone,
  Star,
  Youtube,
} from 'lucide-react';
import {
  BakeryProfile,
  DEFAULT_PROFILE,
  STORAGE_KEY,
  buildTelHref,
  buildWhatsAppHref,
  computeOpenStatus,
  loadStoredProfile,
  sanitizeExternalUrl,
  saveStoredProfile,
} from '@/lib/bakery-config';
import { ReviewSheet } from './ReviewSheet';
import { StoreInfoSheet } from './StoreInfoSheet';
import { ShareSheet } from './ShareSheet';
import { CustomizeSheet } from './CustomizeSheet';

type ActiveSheet = 'review' | 'info' | 'share' | 'customize' | null;

const emptySubscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

export function BakeryHub() {
  const isClient = useIsClient();
  const [savedProfile, setSavedProfile] = useState<BakeryProfile | null>(null);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const profile =
    savedProfile ?? (isClient ? loadStoredProfile() : DEFAULT_PROFILE);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleSaveProfile = (next: BakeryProfile) => {
    setSavedProfile(next);
    saveStoredProfile(next);
    showToast('Bakery page updated');
  };

  const handleResetProfile = () => {
    setSavedProfile(DEFAULT_PROFILE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
    showToast('Restored default bakery details');
  };

  const handleCallClick = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(profile.phoneNumber).catch(() => {});
    }
    showToast(`Calling ${profile.phoneNumber}`);
  };

  const status = computeOpenStatus(profile);
  const instagramHref = sanitizeExternalUrl(
    profile.instagramUrl,
    DEFAULT_PROFILE.instagramUrl
  );
  const youtubeHref = sanitizeExternalUrl(
    profile.youtubeUrl,
    DEFAULT_PROFILE.youtubeUrl
  );
  const facebookHref = sanitizeExternalUrl(
    profile.facebookUrl,
    DEFAULT_PROFILE.facebookUrl
  );
  const whatsappHref = buildWhatsAppHref(
    profile.whatsappNumber,
    profile.whatsappMessage
  );
  const mapsHref = sanitizeExternalUrl(
    profile.googleMapsUrl,
    'https://www.google.com/maps'
  );
  const telHref = buildTelHref(profile.phoneNumber);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-start px-4 py-4 sm:py-8 bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,#FDECE1_0%,#FFF8F5_65%)]">
      <main className="w-full max-w-md flex flex-col gap-3">
        {/* 1. Header Section */}
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[28px] bg-light-surface-container-lowest shadow-sm border border-light-outline-variant/40 overflow-hidden"
        >
          {/* Cover Image */}
          <div className="relative w-full h-24 sm:h-28 bg-light-surface-container-high overflow-hidden">
            {coverFailed ? (
              <div className="w-full h-full bg-gradient-to-br from-[#F8E5D8] via-[#FEEADD] to-[#E9D7CA] flex items-center justify-center">
                <Croissant
                  className="w-8 h-8 text-light-secondary/40"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <Image
                src={profile.coverImage}
                alt={`Freshly baked croissants and artisan pastries at ${profile.name}`}
                fill
                priority
                sizes="(max-width: 480px) 100vw, 448px"
                referrerPolicy="no-referrer"
                onError={() => setCoverFailed(true)}
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-light-on-surface/20 to-transparent" />
          </div>

          {/* Logo & Brand Identity */}
          <div className="px-4 pb-4 flex flex-col items-center text-center -mt-10 relative z-10">
            <div className="relative w-20 h-20 rounded-full bg-light-surface-container-lowest p-1 shadow-md border border-light-outline-variant/40 mb-2 overflow-hidden">
              {logoFailed ? (
                <div className="w-full h-full rounded-full bg-light-surface-container-low flex items-center justify-center">
                  <Croissant
                    className="w-8 h-8 text-light-primary"
                    aria-hidden="true"
                  />
                </div>
              ) : (
                <div className="relative w-full h-full rounded-full overflow-hidden">
                  <Image
                    src={profile.logoImage}
                    alt={`${profile.name} logo`}
                    fill
                    priority
                    sizes="80px"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            <h1 className="font-display text-[26px] leading-[32px] tracking-[-0.25px] font-black text-light-on-surface text-balance">
              {profile.name}
            </h1>

            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant mt-1">
              {profile.tagline}
            </p>

            {/* Live Open Status Badge (clickable for hours & location) */}
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setActiveSheet('info')}
                aria-label={`${status.label} — view opening hours and address`}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-[12px] leading-[16px] font-medium tracking-[0.2px] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                  status.isOpen
                    ? 'bg-status-open-bg text-status-open-text'
                    : 'bg-status-closed-bg text-status-closed-text'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    status.isOpen
                      ? 'bg-status-open-dot'
                      : 'bg-status-closed-dot'
                  }`}
                  aria-hidden="true"
                />
                <span>{status.label}</span>
              </button>
            </div>
          </div>
        </motion.header>

        {/* 2. Google Reviews Section (Most Visually Prominent Action) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="google-reviews-heading"
        >
          <article className="rounded-[20px] bg-light-surface-container-lowest p-4 shadow-md border border-light-primary/15 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-[16px] bg-google-star-bg flex items-center justify-center shrink-0">
                <Star
                  className="w-6 h-6 text-google-star fill-google-star"
                  aria-hidden="true"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2
                    id="google-reviews-heading"
                    className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface"
                  >
                    Google Reviews
                  </h2>
                  <div
                    className="flex items-center gap-0.5 text-google-star shrink-0"
                    aria-label="5 out of 5 stars"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className="w-[14px] h-[14px] fill-google-star text-google-star"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
                <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant mt-0.5 text-pretty">
                  Share your honest experience with us.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveSheet('review')}
              className="w-full inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-[16px] bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold tracking-[0.1px] shadow-sm hover:bg-light-primary-container active:scale-[0.99] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <Star
                className="w-[18px] h-[18px] text-google-star fill-google-star"
                aria-hidden="true"
              />
              <span>Write a Review</span>
            </button>
          </article>
        </motion.section>

        {/* 3. Instagram Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="instagram-heading"
        >
          <a
            href={instagramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => showToast(`Opening ${profile.instagramHandle}`)}
            className="rounded-[20px] bg-light-surface-container-lowest p-4 shadow-sm border border-light-outline-variant/40 flex flex-col gap-3 hover:bg-light-surface-container-low active:scale-[0.99] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-[16px] bg-gradient-to-tr from-instagram-orange via-instagram-pink to-instagram-purple text-light-on-primary flex items-center justify-center shrink-0 shadow-sm">
                <Instagram className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <h2
                  id="instagram-heading"
                  className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface"
                >
                  Follow us on Instagram
                </h2>
                <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant text-pretty">
                  See our latest products and updates.
                </p>
              </div>
            </div>

            <div className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-[16px] bg-instagram-bg text-light-on-surface font-label text-[15px] leading-[20px] font-semibold tracking-[0.1px] border border-instagram-pink/20">
              <span>Follow on Instagram</span>
              <ArrowUpRight
                className="w-[18px] h-[18px] text-instagram-pink shrink-0"
                aria-hidden="true"
              />
            </div>
          </a>
        </motion.section>

        {/* 4. WhatsApp Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="whatsapp-heading"
        >
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => showToast('Opening WhatsApp chat')}
            className="rounded-[20px] bg-light-surface-container-lowest p-4 shadow-sm border border-light-outline-variant/40 flex flex-col gap-3 hover:bg-light-surface-container-low active:scale-[0.99] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-[16px] bg-whatsapp-accent text-light-on-primary flex items-center justify-center shrink-0 shadow-sm">
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <h2
                  id="whatsapp-heading"
                  className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface"
                >
                  Chat with us on WhatsApp
                </h2>
                <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant text-pretty">
                  Have a question? We are just one message away.
                </p>
              </div>
            </div>

            <div className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-[16px] bg-whatsapp-bg text-whatsapp-text font-label text-[15px] leading-[20px] font-semibold tracking-[0.1px] border border-whatsapp-accent/20">
              <span>Chat on WhatsApp</span>
              <ArrowUpRight
                className="w-[18px] h-[18px] shrink-0"
                aria-hidden="true"
              />
            </div>
          </a>
        </motion.section>

        {/* 5. YouTube & Facebook Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          aria-label="YouTube and Facebook links"
          className="grid grid-cols-2 gap-3"
        >
          <a
            href={youtubeHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => showToast(`Opening YouTube ${profile.youtubeHandle}`)}
            className="rounded-[20px] bg-light-surface-container-lowest p-3.5 shadow-sm border border-light-outline-variant/40 flex flex-col gap-3 hover:bg-light-surface-container-low active:scale-[0.99] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[14px] bg-youtube-accent text-light-on-primary flex items-center justify-center shrink-0 shadow-sm">
                <Youtube className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="font-title text-[15px] leading-[20px] font-semibold text-light-on-surface truncate">
                  YouTube
                </h2>
                <p className="font-body text-[12px] leading-[16px] text-light-on-surface-variant truncate">
                  {profile.youtubeHandle}
                </p>
              </div>
            </div>
            <div className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-[14px] bg-youtube-bg text-youtube-text font-label text-[14px] font-semibold border border-youtube-accent/20 whitespace-nowrap">
              <span>Subscribe</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </div>
          </a>

          <a
            href={facebookHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => showToast(`Opening ${profile.name} on Facebook`)}
            className="rounded-[20px] bg-light-surface-container-lowest p-3.5 shadow-sm border border-light-outline-variant/40 flex flex-col gap-3 hover:bg-light-surface-container-low active:scale-[0.99] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[14px] bg-facebook-accent text-light-on-primary flex items-center justify-center shrink-0 shadow-sm">
                <Facebook className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="font-title text-[15px] leading-[20px] font-semibold text-light-on-surface truncate">
                  Facebook
                </h2>
                <p className="font-body text-[12px] leading-[16px] text-light-on-surface-variant truncate">
                  Page updates
                </p>
              </div>
            </div>
            <div className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-[14px] bg-facebook-bg text-facebook-text font-label text-[14px] font-semibold border border-facebook-accent/20 whitespace-nowrap">
              <span>Follow</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </div>
          </a>
        </motion.section>

        {/* 6. Contact Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Direct contact options"
          className="grid grid-cols-2 gap-3"
        >
          <a
            href={telHref}
            onClick={handleCallClick}
            className="inline-flex items-center justify-center gap-2 min-h-12 px-3 py-3 rounded-[16px] bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 font-label text-[15px] leading-[20px] font-semibold shadow-sm hover:bg-light-surface-container-low active:scale-[0.99] transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <Phone
              className="w-[18px] h-[18px] text-light-primary shrink-0"
              aria-hidden="true"
            />
            <span>Call Now</span>
          </a>

          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => showToast('Opening directions in Google Maps')}
            className="inline-flex items-center justify-center gap-2 min-h-12 px-3 py-3 rounded-[16px] bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 font-label text-[15px] leading-[20px] font-semibold shadow-sm hover:bg-light-surface-container-low active:scale-[0.99] transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <Navigation
              className="w-[18px] h-[18px] text-light-secondary shrink-0"
              aria-hidden="true"
            />
            <span>Get Directions</span>
          </a>
        </motion.section>

        {/* 6. Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="pt-2 pb-4 flex flex-col items-center text-center gap-1"
        >
          <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
            Thank you for visiting {profile.name} ❤️
          </p>
          <p className="font-label text-[12px] leading-[16px] text-light-on-surface-variant/80">
            Powered by {profile.poweredBy}
          </p>

          <nav
            aria-label="Page utilities"
            className="mt-2.5 flex items-center justify-center gap-2 text-[12px] text-light-on-surface-variant/80"
          >
            <button
              type="button"
              onClick={() => setActiveSheet('info')}
              className="hover:text-light-primary hover:underline transition-colors py-1 px-1"
            >
              Hours
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveSheet('share')}
              className="hover:text-light-primary hover:underline transition-colors py-1 px-1"
            >
              Share
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveSheet('customize')}
              className="hover:text-light-primary hover:underline transition-colors py-1 px-1"
            >
              Customize
            </button>
          </nav>
        </motion.footer>
      </main>

      {/* Sheets & Modals */}
      <ReviewSheet
        open={activeSheet === 'review'}
        onClose={() => setActiveSheet(null)}
        businessName={profile.name}
        googleReviewUrl={profile.googleReviewUrl}
        onNotify={showToast}
      />
      <StoreInfoSheet
        open={activeSheet === 'info'}
        onClose={() => setActiveSheet(null)}
        profile={profile}
        onNotify={showToast}
      />
      <ShareSheet
        open={activeSheet === 'share'}
        onClose={() => setActiveSheet(null)}
        profile={profile}
        onNotify={showToast}
      />
      <CustomizeSheet
        open={activeSheet === 'customize'}
        onClose={() => setActiveSheet(null)}
        profile={profile}
        onSave={handleSaveProfile}
        onReset={handleResetProfile}
      />

      {/* Subtle Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-label text-[13px] font-medium shadow-lg whitespace-nowrap max-w-[90vw] truncate"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
