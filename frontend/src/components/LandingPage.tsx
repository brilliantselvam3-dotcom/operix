import React, { useEffect, useRef, useState } from 'react';
import '../landing.css';

interface LandingPageProps {
  onNavigateAuth: (mode: 'login' | 'register') => void;
}

const STATS = [
  { icon: '<', target: 120, suffix: 'ms', decimals: 0, label: 'Live Sync Speed', delay: '0.5s' },
  { icon: '%', target: 99.99, suffix: '%', decimals: 2, label: 'Platform Uptime', delay: '0.58s' },
  { icon: '*', target: 24, suffix: '/7', decimals: 0, label: 'Alert Monitoring', delay: '0.66s' },
  { icon: '#', target: 4, suffix: '+', decimals: 0, label: 'Core Ops Modules', delay: '0.74s' },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateAuth }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [counts, setCounts] = useState<string[]>(['0ms', '0.00%', '0/7', '0+']);
  const statsRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    const tryPlay = () => {
      v.play().catch(() => {});
    };
    tryPlay();
    v.addEventListener('loadeddata', tryPlay);
    v.addEventListener('canplay', tryPlay);
    return () => {
      v.removeEventListener('loadeddata', tryPlay);
      v.removeEventListener('canplay', tryPlay);
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 720) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCounts(STATS.map((s) => `${s.target.toFixed(s.decimals)}${s.suffix}`));
      return;
    }

    const startAnimation = () => {
      STATS.forEach((s, i) => {
        const duration = 1500 + i * 80;
        const delay = 480 + i * 90;
        setTimeout(() => {
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = (s.target * eased).toFixed(s.decimals) + s.suffix;
            setCounts((prev) => {
              const next = [...prev];
              next[i] = val;
              return next;
            });
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }, delay);
      });
    };

    const el = statsRef.current;
    if (el && 'IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startAnimation();
            obs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      obs.observe(el);
      return () => obs.disconnect();
    } else {
      startAnimation();
    }
  }, []);

  return (
    <div className={`landing-shell ${menuOpen ? 'menu-open' : ''}`}>
      <div className="bg" aria-hidden="true">
        <video
          ref={videoRef}
          className="bg-video"
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={(e) => e.currentTarget.play().catch(() => {})}
        />
      </div>

      <div className="page">
        <header className="site-header" style={{ justifyContent: 'center', marginTop: '8px' }}>
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-white grid place-items-center shadow-[0_0_26px_rgba(255,255,255,0.35)] shrink-0">
              <img src="/assets/logo.webp" alt="OPERIX Logo" className="w-[72%] h-[72%] object-contain block" />
            </div>
            <span
              className="font-display text-4xl sm:text-5xl md:text-6xl tracking-wide leading-none drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]"
              style={{
                background: 'linear-gradient(135deg, #3B3B5C 0%, #52527A 50%, #6E6E9A 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              OPERIX
            </span>
          </div>
        </header>

        <main className="hero">
          <div className="trust-row anim" style={{ '--d': '0.05s' } as React.CSSProperties}>
            <div className="trust-pill" style={{ marginLeft: 0, paddingLeft: '18px' }}>
              OPERIX · Inventory · CRM · Workforce · Supply Chain
            </div>
          </div>

          <h1 className="headline">
            <span className="headline-line headline-line--1">Real-Time</span>
            <span className="headline-line headline-line--2">Industry Operations</span>
          </h1>

          <p className="subhead anim" style={{ '--d': '0.28s' } as React.CSSProperties}>
            Connect inventory, customers, employee attendance and supply chains
            in one live operations platform.
          </p>

          <div className="cta-wrap anim flex items-center gap-3" style={{ '--d': '0.4s' } as React.CSSProperties}>
            <button type="button" className="cta-btn" onClick={() => onNavigateAuth('login')}>
              Sign in to Dashboard
            </button>
          </div>
        </main>

        <footer className="stats-footer" ref={statsRef} aria-label="Platform metrics">
          {STATS.map((s, idx) => (
            <div key={s.label} className="stat-item anim" style={{ '--d': s.delay } as React.CSSProperties}>
              <span className="stat-value">{counts[idx]}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </footer>
      </div>

      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <nav className="mobile-sheet" aria-label="Mobile navigation">
            <a
              href="#home"
              className="mobile-link is-active"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(false);
              }}
            >
              Home
            </a>
            <button
              type="button"
              className="mobile-sign-in"
              onClick={() => {
                setMenuOpen(false);
                onNavigateAuth('login');
              }}
            >
              Sign in
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};
