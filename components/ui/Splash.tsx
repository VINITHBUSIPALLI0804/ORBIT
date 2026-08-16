"use client";

import { useEffect, useState } from 'react';

export default function Splash() {
  const DURATION_MS = 5000; // overall reveal duration (5s) per request.
  const FADE_MS = 900; // fade/unmount buffer

  const [leaving, setLeaving] = useState(false);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLeaving(true), DURATION_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setMounted(false), FADE_MS);
    return () => clearTimeout(t);
  }, [leaving]);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] flex items-center justify-center splash-container transition-opacity duration-300 ${
        leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-center p-0 relative">
        <style>{`
          :root { --splash-vignette: radial-gradient(ellipse at center, rgba(0,0,0,0.0) 0%, rgba(0,0,0,0.12) 40%, rgba(0,0,0,0.4) 100%); }
          .splash-container { background-image: linear-gradient(180deg, rgba(6,8,15,0.99), rgba(6,8,15,0.97)); }

          .splash-img {
            max-width: 95vw;
            max-height: 95vh;
            width: auto;
            height: auto;
            object-fit: contain;
            transform-origin: center;
            filter: drop-shadow(0 14px 40px rgba(0,0,0,0.65));
            /* mask reveal (left-to-right) */
            -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 18%, black 100%);
            mask-image: linear-gradient(90deg, transparent 0%, black 18%, black 100%);
            -webkit-mask-size: 200% 100%;
            mask-size: 200% 100%;
            -webkit-mask-position: 0% 0%;
            mask-position: 0% 0%;
            animation: splashReveal ${DURATION_MS}ms cubic-bezier(.16,.9,.24,1) forwards;
          }

          @keyframes splashReveal {
            0% {
              opacity: 0;
              transform: scale(0.94) translateY(8px);
              filter: blur(12px) brightness(0.72);
              -webkit-mask-position: 0% 0%;
              mask-position: 0% 0%;
            }
            18% {
              opacity: 1;
              transform: scale(1) translateY(0);
              filter: blur(4px) brightness(1);
              -webkit-mask-position: 28% 0%;
              mask-position: 28% 0%;
            }
            60% {
              opacity: 1;
              transform: scale(1.02) translateY(-2px);
              filter: blur(0px) brightness(1.02) saturate(1.02);
              -webkit-mask-position: 100% 0%;
              mask-position: 100% 0%;
            }
            78% {
              transform: scale(1.03) translateY(-6px);
            }
            92% {
              opacity: 0.92;
              transform: scale(1.06) translateY(-12px);
            }
            100% {
              opacity: 0;
              transform: scale(1.12) translateY(-28px) rotate(-0.6deg);
              filter: blur(6px) brightness(0.9);
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .splash-img { animation: none !important; opacity: 1 !important; transform: none !important; -webkit-mask-image: none !important; mask-image: none !important; }
            .splash-static { animation: none !important; opacity: 0.5 !important; transform: none !important; }
          }

          .splash-static {
            position: absolute;
            width: 18vw;
            height: 6vh;
            right: 6vw;
            bottom: 10vh;
            max-width: 280px;
            max-height: 84px;
            background: linear-gradient(90deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02));
            border-radius: 6px;
            box-shadow: 0 8px 30px rgba(0,0,0,0.45);
            backdrop-filter: blur(6px) saturate(1.05);
            opacity: 0.7;
            transform: translate3d(0,0,0);
            animation: floatDrift 4200ms ease-in-out infinite alternate;
            pointer-events: none;
          }

          @keyframes floatDrift {
            0% { transform: translate3d(0px, 0px, 0) rotate(0deg); opacity: 0.6; }
            50% { transform: translate3d(-8px, -6px, 0) rotate(-0.35deg); opacity: 0.78; }
            100% { transform: translate3d(6px, -12px, 0) rotate(0.2deg); opacity: 0.68; }
          }

          .splash-vignette { position: absolute; inset: 0; pointer-events: none; background: var(--splash-vignette); mix-blend-mode: multiply; opacity: 0.85; }
        `}</style>

        <picture>
          <source srcSet="/logo.webp" type="image/webp" />
          <source srcSet="/logo.png" type="image/png" />
          <img src="/logo.svg" alt="ORBIT" className="splash-img" />
        </picture>

        {/* subtle movable static/accent element */}
        <div className="splash-static" aria-hidden="true" />

        <div className="splash-vignette" aria-hidden="true" />
      </div>
    </div>
  );
}
