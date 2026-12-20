import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X, Mail } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import { cn } from '../../lib/utils';
import { BrandLogo } from '../common/BrandLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useSettings();
  const location = useLocation();

  const activeSocials = Object.entries(settings.socialLinks || {}).filter(
    ([, url]) => typeof url === 'string' && url.trim().length > 0
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#080808] text-white">
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#080808]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Emblem + Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <BrandLogo size="sm" />
          </Link>

          {/* Zone 2: 4 Clean Text Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200',
                    isActive
                      ? 'text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-px after:bg-white'
                      : 'text-zinc-400 hover:text-white'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Primary Action CTA + Mobile Drawer Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-zinc-200"
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileOpen && (
          <div className="border-t border-white/10 bg-[#0d0d0d]/95 px-4 py-5 backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const isCurrent =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                      isCurrent
                        ? 'bg-white/10 text-white'
                        : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-black"
              >
                <span>Let&apos;s Talk</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/[0.08] bg-[#080808]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <Link to="/" className="inline-block transition-opacity hover:opacity-90">
                <BrandLogo size="lg" />
              </Link>
              <p className="mt-3 text-sm font-medium text-zinc-300">
                Think. Create. Execute. Grow.
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-500">
                Creative technology store designing and engineering web platforms,
                product interfaces, and custom digital systems for ambitious brands.
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {NAV_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-zinc-400 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/admin/login"
                    className="text-zinc-500 transition-colors hover:text-zinc-300"
                  >
                    Store Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Direct Contact
              </h3>
              <div className="mt-4 space-y-3 text-sm">
                {settings.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex items-center gap-2 text-zinc-300 transition-colors hover:text-white"
                  >
                    <Mail className="h-4 w-4 text-zinc-400" />
                    <span>{settings.email}</span>
                  </a>
                )}

                {activeSocials.length > 0 && (
                  <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2">
                    {activeSocials.map(([platform, url]) => (
                      <a
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="capitalize text-zinc-400 transition-colors hover:text-white"
                      >
                        {platform}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} GROKY Store. All rights reserved.</p>
            <p>Monochrome Digital Engineering &amp; Product Showcase</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
