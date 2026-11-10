'use client';

import React, { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ShareButtonProps {
  title: string;
  text?: string;
  label?: string;
}

/**
 * Web Share on mobile, clipboard fallback elsewhere.
 *
 * Three fixes over the previous inline version:
 *  - `navigator.share` rejects with `AbortError` when the visitor dismisses the
 *    OS sheet. Unhandled, that surfaced as an uncaught promise rejection.
 *  - `navigator.clipboard` is undefined on insecure origins and can reject
 *    without a user gesture, which left the button doing nothing at all.
 *  - the fallback used `alert()`, which blocks the main thread and looks like a
 *    browser warning; confirmation is now inline.
 */
export default function ShareButton({ title, text, label = 'Bagikan' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        // Visitor closed the share sheet - not an error worth reporting.
        if ((error as Error)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Last resort on an insecure origin or a denied permission: select the
      // URL so the visitor can copy it themselves.
      window.prompt('Salin tautan halaman ini:', url);
    }
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleShare}
      className="border border-slate-800 bg-slate-950/80 text-slate-300"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Tautan disalin
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" aria-hidden="true" /> {label}
        </>
      )}
    </Button>
  );
}
