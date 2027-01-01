'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink, Star } from 'lucide-react';
import { BakeryModal } from './BakeryModal';
import {
  REVIEW_STORAGE_KEY,
  SavedReviewDraft,
  sanitizeExternalUrl,
} from '@/lib/bakery-config';

interface ReviewSheetProps {
  open: boolean;
  onClose: () => void;
  businessName: string;
  googleReviewUrl: string;
  onNotify: (message: string) => void;
}

type SuggestionCategory = 'all' | 'cakes' | 'custom' | 'cafe';

interface ReviewSuggestion {
  id: string;
  category: Exclude<SuggestionCategory, 'all'>;
  categoryLabel: string;
  text: string;
}

const SUGGESTION_CATEGORIES: { value: SuggestionCategory; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'cakes', label: 'Cakes' },
  { value: 'custom', label: 'Custom' },
  { value: 'cafe', label: 'Cafe' },
];

const REVIEW_SUGGESTIONS: ReviewSuggestion[] = [
  {
    id: 'cakes-1',
    category: 'cakes',
    categoryLabel: 'Cakes',
    text: "Best cake shop in Kopargaon! The cakes are super fresh, soft, and delicious. Highly recommend Rashmi's Basket Cakes & Cafe.",
  },
  {
    id: 'cakes-2',
    category: 'cakes',
    categoryLabel: 'Cakes',
    text: 'Amazing taste and lovely presentation! Ordered a cake here and everyone loved it. Great service and cozy cafe vibe.',
  },
  {
    id: 'cakes-3',
    category: 'cakes',
    categoryLabel: 'Cakes',
    text: 'Freshly baked, pure veg, and amazing flavors! Definitely my go-to place in Kopargaon for cakes and pastries.',
  },
  {
    id: 'custom-1',
    category: 'custom',
    categoryLabel: 'Custom',
    text: "Ordered a custom birthday cake from Rashmi's Basket Cakes & Cafe and it exceeded all expectations. Both the design and the taste were 10/10. Thank you for making our celebration special!",
  },
  {
    id: 'custom-2',
    category: 'custom',
    categoryLabel: 'Custom',
    text: "Hands down the best place in Kopargaon for customized cakes! Rashmi ma'am understood our exact design requirement, and the cake tasted super fresh and not overly sweet.",
  },
  {
    id: 'custom-3',
    category: 'custom',
    categoryLabel: 'Custom',
    text: 'We ordered a celebration cake here and the detailing was spot on. Great quality ingredients, timely delivery, and very polite service.',
  },
  {
    id: 'cafe-1',
    category: 'cafe',
    categoryLabel: 'Cafe',
    text: "Loved the cozy ambiance and fresh pastries at Rashmi's Basket! The cheesecake and mawa cake are must-tries. Very hygienic and friendly staff.",
  },
  {
    id: 'cafe-2',
    category: 'cafe',
    categoryLabel: 'Cafe',
    text: 'Great little cafe on Ram Mandir Road! Stopped by for desserts and snacks—everything tasted homemade, fresh, and reasonably priced.',
  },
];

const RATING_LABELS: Record<number, string> = {
  1: 'Needs work',
  2: 'Okay visit',
  3: 'Good experience',
  4: 'Really enjoyed it',
  5: 'Loved every bite',
};

export function ReviewSheet({
  open,
  onClose,
  businessName,
  googleReviewUrl,
  onNotify,
}: ReviewSheetProps) {
  const [rating, setRating] = useState<number>(5);
  const [hovered, setHovered] = useState<number | null>(null);
  const [note, setNote] = useState<string>('');
  const [selectedCategory, setSelectedCategory] =
    useState<SuggestionCategory>('all');
  const [copied, setCopied] = useState(false);

  const activeStar = hovered ?? rating;
  const safeUrl = sanitizeExternalUrl(
    googleReviewUrl,
    'https://www.google.com/maps'
  );

  const visibleSuggestions =
    selectedCategory === 'all'
      ? REVIEW_SUGGESTIONS
      : REVIEW_SUGGESTIONS.filter((s) => s.category === selectedCategory);

  const handleSelectSuggestion = (text: string) => {
    setNote(text);
    setCopied(false);
  };

  const handleCopyDraft = async () => {
    const text = note.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify('Review note copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Select the text to copy your review note');
    }
  };

  const handleOpenGoogle = () => {
    const trimmed = note.trim();
    if (trimmed) {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(trimmed).catch(() => {});
      }
      const draft: SavedReviewDraft = {
        rating,
        note: trimmed,
        submittedAt: new Date().toISOString(),
      };
      try {
        window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(draft));
      } catch {
        // Ignore storage errors
      }
      onNotify('Note copied — opening Google Reviews');
      return;
    }
    onNotify(`Opening Google Reviews for ${businessName}`);
  };

  return (
    <BakeryModal
      open={open}
      onClose={onClose}
      title="Write a Google Review"
      description={`Share your honest experience with ${businessName}.`}
    >
      <div className="flex flex-col gap-4">
        {/* Star Rating */}
        <div className="flex flex-col items-center gap-1.5 py-2.5 px-4 rounded-[16px] bg-light-surface-container-low">
          <div
            className="flex items-center gap-1"
            role="radiogroup"
            aria-label="Select star rating"
            onMouseLeave={() => setHovered(null)}
          >
            {[1, 2, 3, 4, 5].map((value) => {
              const filled = value <= activeStar;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value === 1 ? '' : 's'}`}
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHovered(value)}
                  className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-full transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                >
                  <Star
                    className={`w-7 h-7 transition-colors ${
                      filled
                        ? 'text-google-star fill-google-star'
                        : 'text-light-outline-variant'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
          <p className="font-label text-[12px] font-medium text-light-on-surface-variant">
            {RATING_LABELS[activeStar]}
          </p>
        </div>

        {/* Review Note */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="review-note-input"
              className="font-label text-[13px] font-medium text-light-on-surface"
            >
              Your review note
            </label>
            {note.trim().length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setNote('');
                  setCopied(false);
                }}
                className="font-label text-[12px] font-medium text-light-on-surface-variant hover:text-light-primary transition-colors"
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            id="review-note-input"
            rows={3}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setCopied(false);
            }}
            placeholder="Tap a suggestion below or write your own review..."
            className="w-full rounded-[12px] border border-light-outline-variant/80 bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[13.5px] leading-[19px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/15 resize-none"
          />
        </div>

        {/* Suggested Reviews */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-[12px] font-medium text-light-on-surface-variant">
              Tap a suggestion to use it
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filter review suggestions"
            className="grid grid-cols-4 gap-1 p-1 rounded-[10px] bg-light-surface-container-low"
          >
            {SUGGESTION_CATEGORIES.map((tab) => {
              const active = selectedCategory === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(tab.value)}
                  className={`min-h-[34px] px-2 rounded-[7px] font-label text-[12px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="max-h-48 overflow-y-auto flex flex-col gap-2 pr-0.5">
            {visibleSuggestions.map((suggestion) => {
              const isSelected = note.trim() === suggestion.text;
              return (
                <button
                  key={suggestion.id}
                  type="button"
                  onClick={() => handleSelectSuggestion(suggestion.text)}
                  className={`w-full text-left rounded-[12px] px-3 py-2.5 border transition-colors ${
                    isSelected
                      ? 'bg-light-surface-container-low border-light-primary/40 text-light-on-surface'
                      : 'bg-light-surface-container-lowest border-light-outline-variant/50 text-light-on-surface-variant hover:bg-light-surface-container-low/60 hover:text-light-on-surface'
                  }`}
                >
                  <span className="block font-body text-[13px] leading-[18px]">
                    {suggestion.text}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/30">
          {note.trim().length > 0 && (
            <button
              type="button"
              onClick={handleCopyDraft}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[14px] border border-light-outline-variant/70 bg-light-surface-container-lowest text-light-on-surface font-label text-[14px] font-medium hover:bg-light-surface-container-low transition-colors"
            >
              {copied ? (
                <>
                  <Check
                    className="w-4 h-4 text-status-open-text"
                    aria-hidden="true"
                  />
                  <span>Note copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy note</span>
                </>
              )}
            </button>
          )}

          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenGoogle}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[16px] bg-light-primary text-light-on-primary font-label text-[15px] font-semibold shadow-sm hover:bg-light-primary-container active:scale-[0.99] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <Star
              className="w-4 h-4 text-google-star fill-google-star"
              aria-hidden="true"
            />
            <span>Continue to Google Reviews</span>
            <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
          </a>
        </div>
      </div>
    </BakeryModal>
  );
}
