import { Link } from 'react-router-dom';
import { Sparkles, Mail, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-purple-500/15 bg-[#06040a]/90">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-600">
                <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
              </div>
              <span className="font-display text-lg font-bold text-white">UNSAID – GECWC</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
              Your Campus. Your Stories. Your Identity. An anonymous community space built for
              Government Engineering College West Champaran students to share thoughts safely
              under human moderation.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-400">
              <li>
                <Link to="/explore" className="transition-colors hover:text-purple-300">
                  Explore Confessions
                </Link>
              </li>
              <li>
                <Link to="/submit" className="transition-colors hover:text-purple-300">
                  Share a Confession
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-purple-300">
                  Community Guidelines
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Legal &amp; Contact
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-400">
              <li>
                <Link to="/privacy" className="transition-colors hover:text-purple-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-purple-300">
                  Terms of Use
                </Link>
              </li>
              <li className="flex items-center gap-1.5 text-zinc-400">
                <Mail className="h-3.5 w-3.5 text-purple-400" aria-hidden="true" />
                <span>moderation@unsaid-gecwc.campus</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} UNSAID – GECWC. All confessions are moderated before publishing.</p>
          <p className="flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-purple-400" aria-hidden="true" />
            Built for Government Engineering College West Champaran
          </p>
        </div>
      </div>
    </footer>
  );
}
