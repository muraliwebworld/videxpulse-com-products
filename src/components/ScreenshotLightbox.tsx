'use client';

import React, { useEffect, useState } from 'react';
import { X, ZoomIn } from 'lucide-react';

export function ZoomableScreenshot({
  src,
  alt,
  className = '',
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`group relative block w-full text-left cursor-zoom-in focus:outline-none ${className}`}
        title="Click to view full resolution"
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-auto object-contain"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'low'}
        />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-700/80 text-[11px] font-medium text-slate-200 opacity-0 group-hover:opacity-100 transition">
          <ZoomIn className="w-3.5 h-3.5 text-indigo-400" />
          <span>Click to enlarge</span>
        </span>
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-7xl w-full max-h-[92vh] flex flex-col items-center gap-3"
          >
            <div className="w-full flex items-center justify-between gap-4 px-2">
              <span className="text-xs sm:text-sm font-medium text-slate-200 truncate">{alt}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-xs text-white shrink-0"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
            <div className="overflow-auto max-h-[84vh] w-full flex items-center justify-center rounded-xl border border-slate-800 bg-slate-950/90 p-2">
              <img
                src={src}
                alt={alt}
                className="max-w-full max-h-[80vh] w-auto h-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
