'use client';

import { useState, useSyncExternalStore } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { BakeryModal } from './BakeryModal';
import { BakeryProfile } from '@/lib/bakery-config';

interface ShareSheetProps {
  open: boolean;
  onClose: () => void;
  profile: BakeryProfile;
  onNotify: (message: string) => void;
}

const emptySubscribe = () => () => {};

export function ShareSheet({
  open,
  onClose,
  profile,
  onNotify,
}: ShareSheetProps) {
  const [copied, setCopied] = useState(false);

  const pageUrl = useSyncExternalStore(
    emptySubscribe,
    () => window.location.href,
    () => ''
  );
  const canNativeShare = useSyncExternalStore(
    emptySubscribe,
    () => typeof navigator.share === 'function',
    () => false
  );

  const handleCopyLink = async () => {
    if (!pageUrl) return;
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      onNotify('Page link copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Could not copy link automatically');
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: profile.name,
        text: profile.tagline,
        url: pageUrl,
      });
    } catch {
      // User dismissed share dialog
    }
  };

  return (
    <BakeryModal
      open={open}
      onClose={onClose}
      title="Share this page"
      description={`Invite friends and neighbors to connect with ${profile.name}.`}
    >
      <div className="flex flex-col gap-4">
        <div className="rounded-[12px] bg-light-surface-container-low px-3.5 py-3 border border-light-outline-variant/40">
          <p className="font-label text-[11px] font-medium text-light-on-surface-variant mb-1">
            Page URL
          </p>
          <p className="font-mono text-[12px] text-light-on-surface break-all">
            {pageUrl || 'Loading link...'}
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[16px] bg-light-primary text-light-on-primary font-label text-[15px] font-semibold shadow-sm hover:bg-light-primary-container transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy link</span>
              </>
            )}
          </button>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[14px] border border-light-outline-variant/70 bg-light-surface-container-lowest text-light-on-surface font-label text-[14px] font-medium hover:bg-light-surface-container-low transition-colors"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>Share via device</span>
            </button>
          )}
        </div>
      </div>
    </BakeryModal>
  );
}
