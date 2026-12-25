import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, PenLine, Sparkles, ShieldCheck } from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-purple-500/15 bg-[#07050c]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600 shadow-lg shadow-purple-900/40 transition-transform duration-200 group-hover:scale-105">
            <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-lg font-bold tracking-tight text-white">
              UNSAID
            </span>
            <span className="ml-1.5 rounded-md border border-purple-500/30 bg-purple-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-purple-300">
              GECWC
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-purple-500/15 text-white'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-200"
            title="Moderator Portal"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Mod Portal
          </Link>
          <Link to="/submit" className="btn-primary text-sm">
            <PenLine className="h-4 w-4" aria-hidden="true" />
            Submit Confession
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 md:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-purple-500/15 bg-[#0b0714] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-purple-500/15 text-white'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to="/submit"
              onClick={() => setMobileOpen(false)}
              className="btn-primary mt-2 w-full text-sm"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
              Submit Confession
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-400 hover:bg-white/5"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Moderator Portal
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
