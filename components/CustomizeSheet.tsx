'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { BakeryModal } from './BakeryModal';
import {
  BakeryProfile,
  DEFAULT_PROFILE,
  StatusMode,
} from '@/lib/bakery-config';

interface CustomizeSheetProps {
  open: boolean;
  onClose: () => void;
  profile: BakeryProfile;
  onSave: (next: BakeryProfile) => void;
  onReset: () => void;
}

export function CustomizeSheet({
  open,
  onClose,
  profile,
  onSave,
  onReset,
}: CustomizeSheetProps) {
  return (
    <BakeryModal
      open={open}
      onClose={onClose}
      title="Customize Page"
      description="Update your bakery details and links. Changes save automatically on this device."
    >
      {open && (
        <CustomizeForm
          profile={profile}
          onSave={onSave}
          onReset={onReset}
          onClose={onClose}
        />
      )}
    </BakeryModal>
  );
}

interface CustomizeFormProps {
  profile: BakeryProfile;
  onSave: (next: BakeryProfile) => void;
  onReset: () => void;
  onClose: () => void;
}

function CustomizeForm({
  profile,
  onSave,
  onReset,
  onClose,
}: CustomizeFormProps) {
  const [draft, setDraft] = useState<BakeryProfile>(profile);

  const update = <K extends keyof BakeryProfile>(
    key: K,
    value: BakeryProfile[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({
      ...draft,
      name: draft.name.trim() || DEFAULT_PROFILE.name,
      tagline: draft.tagline.trim() || DEFAULT_PROFILE.tagline,
      poweredBy: draft.poweredBy.trim() || DEFAULT_PROFILE.poweredBy,
    });
    onClose();
  };

  const inputClass =
    'w-full min-h-[42px] rounded-[10px] border border-light-outline-variant/80 bg-light-surface-container-lowest px-3 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/15';
  const labelClass =
    'block font-label text-[12px] font-medium text-light-on-surface-variant mb-1';

  return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="cfg-name" className={labelClass}>
            Bakery Name
          </label>
          <input
            id="cfg-name"
            type="text"
            value={draft.name}
            onChange={(e) => update('name', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="cfg-tagline" className={labelClass}>
            Tagline
          </label>
          <input
            id="cfg-tagline"
            type="text"
            value={draft.tagline}
            onChange={(e) => update('tagline', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <span className={labelClass}>Status Badge</span>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[12px] bg-light-surface-container-low">
            {(
              [
                { value: 'open', label: 'Open Today' },
                { value: 'auto', label: 'By Hours' },
                { value: 'closed', label: 'Closed' },
              ] as { value: StatusMode; label: string }[]
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => update('statusMode', option.value)}
                className={`min-h-[38px] px-2 rounded-[8px] font-label text-[12px] font-medium transition-colors whitespace-nowrap ${
                  draft.statusMode === option.value
                    ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="cfg-open" className={labelClass}>
              Opens
            </label>
            <input
              id="cfg-open"
              type="time"
              value={draft.openTime}
              onChange={(e) => update('openTime', e.target.value)}
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="cfg-close" className={labelClass}>
              Closes
            </label>
            <input
              id="cfg-close"
              type="time"
              value={draft.closeTime}
              onChange={(e) => update('closeTime', e.target.value)}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cfg-google" className={labelClass}>
            Google Review URL
          </label>
          <input
            id="cfg-google"
            type="url"
            value={draft.googleReviewUrl}
            onChange={(e) => update('googleReviewUrl', e.target.value)}
            placeholder="https://g.page/r/..."
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="cfg-insta-handle" className={labelClass}>
              Instagram Handle
            </label>
            <input
              id="cfg-insta-handle"
              type="text"
              value={draft.instagramHandle}
              onChange={(e) => update('instagramHandle', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cfg-insta-url" className={labelClass}>
              Instagram URL
            </label>
            <input
              id="cfg-insta-url"
              type="url"
              value={draft.instagramUrl}
              onChange={(e) => update('instagramUrl', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="cfg-yt-handle" className={labelClass}>
              YouTube Handle
            </label>
            <input
              id="cfg-yt-handle"
              type="text"
              value={draft.youtubeHandle}
              onChange={(e) => update('youtubeHandle', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cfg-yt-url" className={labelClass}>
              YouTube URL
            </label>
            <input
              id="cfg-yt-url"
              type="url"
              value={draft.youtubeUrl}
              onChange={(e) => update('youtubeUrl', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cfg-fb-url" className={labelClass}>
            Facebook URL
          </label>
          <input
            id="cfg-fb-url"
            type="url"
            value={draft.facebookUrl}
            onChange={(e) => update('facebookUrl', e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="cfg-wa-number" className={labelClass}>
              WhatsApp Number
            </label>
            <input
              id="cfg-wa-number"
              type="text"
              value={draft.whatsappNumber}
              onChange={(e) => update('whatsappNumber', e.target.value)}
              placeholder="15552345678"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="cfg-phone" className={labelClass}>
              Phone Number
            </label>
            <input
              id="cfg-phone"
              type="text"
              value={draft.phoneNumber}
              onChange={(e) => update('phoneNumber', e.target.value)}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cfg-wa-msg" className={labelClass}>
            WhatsApp Prefilled Message
          </label>
          <input
            id="cfg-wa-msg"
            type="text"
            value={draft.whatsappMessage}
            onChange={(e) => update('whatsappMessage', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="cfg-address" className={labelClass}>
            Street Address
          </label>
          <input
            id="cfg-address"
            type="text"
            value={draft.address}
            onChange={(e) => update('address', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="cfg-maps" className={labelClass}>
            Google Maps URL
          </label>
          <input
            id="cfg-maps"
            type="url"
            value={draft.googleMapsUrl}
            onChange={(e) => update('googleMapsUrl', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="cfg-brand" className={labelClass}>
            Footer Brand Credit
          </label>
          <input
            id="cfg-brand"
            type="text"
            value={draft.poweredBy}
            onChange={(e) => update('poweredBy', e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant/30">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-[12px] font-label text-[13px] font-medium text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-[12px] font-label text-[14px] font-medium text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-[14px] bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </form>
  );
}
