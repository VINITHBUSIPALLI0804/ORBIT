'use client';

import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface DataTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  trigger?: 'hover' | 'click';
  className?: string;
}

export default function DataTooltip({
  children,
  content,
  position = 'top',
  trigger = 'hover',
  className,
}: DataTooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen((v) => !v);
    }
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
      setOpen(false);
    }
  };

  const positionStyles = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowStyles = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-orbit-panel-raised',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-orbit-panel-raised',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-orbit-panel-raised',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-orbit-panel-raised',
  };

  if (trigger === 'click') {
    return (
      <div ref={rootRef} className={`relative inline-flex ${className ?? ''}`}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-tooltip`}
          aria-describedby={`${id}-tooltip`}
          onClick={() => setOpen((v) => !v)}
          onKeyDown={handleKeyDown}
          className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orbit-amber"
        >
          {children}
        </button>
        {open && createPortal(
          <div
            ref={tooltipRef}
            id={`${id}-tooltip`}
            role="tooltip"
            className={`absolute z-50 ${positionStyles[position]} w-[min(20rem,calc(100vw-2rem))] border border-orbit-border bg-orbit-panel-raised p-3 shadow-[var(--orbit-shadow)] animate-in fade-in zoom-in-95 duration-150`}
          >
            <div className="text-xs leading-relaxed text-orbit-ink-dim">{content}</div>
            <div
              className={`absolute w-0 h-0 border-4 border-transparent ${arrowStyles[position]}`}
              aria-hidden="true"
            />
          </div>,
          document.body
        )}
      </div>
    );
  }

  return (
    <div ref={rootRef} className={`relative inline-flex ${className ?? ''}`} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
      <span tabIndex={0} onKeyDown={handleKeyDown} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orbit-amber">
        {children}
      </span>
      {open && createPortal(
        <div
          ref={tooltipRef}
          id={`${id}-tooltip`}
          role="tooltip"
          className={`absolute z-50 ${positionStyles[position]} w-[min(20rem,calc(100vw-2rem))] border border-orbit-border bg-orbit-panel-raised p-3 shadow-[var(--orbit-shadow)] animate-in fade-in zoom-in-95 duration-150`}
        >
          <div className="text-xs leading-relaxed text-orbit-ink-dim">{content}</div>
          <div
            className={`absolute w-0 h-0 border-4 border-transparent ${arrowStyles[position]}`}
            aria-hidden="true"
          />
        </div>,
        document.body
      )}
    </div>
  );
}