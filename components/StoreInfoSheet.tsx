'use client';

import { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Instagram,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import { BakeryModal } from './BakeryModal';
import {
  BakeryProfile,
  DAY_NAMES,
  buildTelHref,
  computeOpenStatus,
  formatTime12h,
  sanitizeExternalUrl,
} from '@/lib/bakery-config';

interface StoreInfoSheetProps {
  open: boolean;
  onClose: () => void;
  profile: BakeryProfile;
  onNotify: (message: string) => void;
}

export function StoreInfoSheet({
  open,
  onClose,
  profile,
  onNotify,
}: StoreInfoSheetProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const status = computeOpenStatus(profile);
  const today = new Date().getDay();
  const safeMapsUrl = sanitizeExternalUrl(
    profile.googleMapsUrl,
    'https://www.google.com/maps'
  );
  const safeInstaUrl = sanitizeExternalUrl(
    profile.instagramUrl,
    'https://www.instagram.com/'
  );

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      onNotify(`${label} copied`);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      onNotify(`Copy failed — ${value}`);
    }
  };

  return (
    <BakeryModal
      open={open}
      onClose={onClose}
      title="Hours & Location"
      description={profile.name}
    >
      <div className="flex flex-col gap-5">
        {/* Address */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-light-outline-variant/30">
          <div className="flex items-start gap-3 min-w-0">
            <MapPin
              className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-label text-[12px] font-medium text-light-on-surface-variant">
                Address
              </p>
              <p className="font-body text-[14px] text-light-on-surface mt-0.5">
                {profile.address}
              </p>
              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-1.5 font-label text-[13px] font-medium text-light-secondary hover:underline"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open in Google Maps</span>
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('address', profile.address, 'Address')}
            aria-label="Copy address"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[10px] text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors shrink-0"
          >
            {copiedField === 'address' ? (
              <Check className="w-4 h-4 text-status-open-text" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Phone */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-light-outline-variant/30">
          <div className="flex items-center gap-3 min-w-0">
            <Phone
              className="w-5 h-5 text-light-primary shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-label text-[12px] font-medium text-light-on-surface-variant">
                Phone
              </p>
              <a
                href={buildTelHref(profile.phoneNumber)}
                className="font-body text-[14px] text-light-on-surface hover:underline tabular-nums"
              >
                {profile.phoneNumber}
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('phone', profile.phoneNumber, 'Phone number')}
            aria-label="Copy phone number"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[10px] text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors shrink-0"
          >
            {copiedField === 'phone' ? (
              <Check className="w-4 h-4 text-status-open-text" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Instagram */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-light-outline-variant/30">
          <div className="flex items-center gap-3 min-w-0">
            <Instagram
              className="w-5 h-5 text-instagram-pink shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-label text-[12px] font-medium text-light-on-surface-variant">
                Instagram
              </p>
              <a
                href={safeInstaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-[14px] text-light-on-surface hover:underline truncate block"
              >
                {profile.instagramHandle}
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              handleCopy('insta', profile.instagramHandle, 'Instagram handle')
            }
            aria-label="Copy Instagram handle"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[10px] text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors shrink-0"
          >
            {copiedField === 'insta' ? (
              <Check className="w-4 h-4 text-status-open-text" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Weekly Hours */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <h3 className="font-title text-[14px] font-semibold text-light-on-surface">
                Opening Hours
              </h3>
            </div>
            <span
              className={`font-label text-[12px] font-medium ${
                status.isOpen
                  ? 'text-status-open-text'
                  : 'text-status-closed-text'
              }`}
            >
              {status.label}
            </span>
          </div>

          <dl className="flex flex-col gap-1.5 text-[13px] pt-1">
            {DAY_NAMES.map((dayName, idx) => {
              const isClosed = profile.closedDays.includes(idx);
              const isToday = idx === today;
              return (
                <div
                  key={dayName}
                  className={`flex items-center justify-between py-1 px-2 rounded-[8px] ${
                    isToday
                      ? 'bg-light-surface-container-low font-medium text-light-on-surface'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  <dt>
                    {dayName}
                    {isToday ? ' (Today)' : ''}
                  </dt>
                  <dd className="font-mono text-[12px] tabular-nums">
                    {isClosed
                      ? 'Closed'
                      : `${formatTime12h(profile.openTime)} – ${formatTime12h(
                          profile.closeTime
                        )}`}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </BakeryModal>
  );
}
