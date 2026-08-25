'use client';

import React, { useState } from 'react';
import { QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import QrPlaqueDialog from './QrPlaqueDialog';

/**
 * Thin trigger so a Server Component page can drop the QR plaque dialog in
 * without becoming a Client Component itself. `QrPlaqueDialog` (and, through
 * it, the `qrcode` library) is only imported once this mounts.
 */
export default function QrPlaqueLauncher({
  siteName,
  value,
}: {
  siteName: string;
  value: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen(true)}
        className="border border-slate-800 bg-slate-950/80 text-slate-300"
      >
        <QrCode className="h-4 w-4 text-amber-400" aria-hidden="true" />
        <span className="hidden sm:inline">QR Plakat</span>
      </Button>

      <QrPlaqueDialog
        isOpen={open}
        onClose={() => setOpen(false)}
        siteName={siteName}
        value={value}
      />
    </>
  );
}
