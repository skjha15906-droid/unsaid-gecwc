import { Link } from 'react-router-dom';
import { ShieldCheck, EyeOff, Scale, AlertTriangle } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          About UNSAID – GECWC
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-400">
          UNSAID – GECWC is an independent, moderated anonymous confession platform created for
          students of Government Engineering College West Champaran.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass-card p-6">
          <EyeOff className="h-6 w-6 text-purple-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-semibold text-white">
            How Privacy Works
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            We do not collect names, phone numbers, emails, or student IDs when you submit a
            confession or comment, and we do not store raw IP addresses for analytics. However,
            like any web service, standard server or hosting infrastructure logs may exist for
            security and legal compliance, so no online platform can guarantee absolute anonymity.
          </p>
        </div>

        <div className="glass-card p-6">
          <ShieldCheck className="h-6 w-6 text-fuchsia-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-semibold text-white">
            Pre-Publication Moderation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Every submitted confession and comment starts in a private pending queue. Nothing is
            published automatically. Moderators review submissions against our community guidelines
            before they appear on the public feed.
          </p>
        </div>
      </div>

      <section className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="h-5 w-5 text-rose-400" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-white">Prohibited Content</h2>
        </div>
        <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
          <li>• Bullying, harassment, or targeted intimidation of students, faculty, or staff.</li>
          <li>• Threats of violence, hate speech, or discriminatory remarks.</li>
          <li>• Disclosure of personal information (doxxing), phone numbers, or private photos.</li>
          <li>• Defamation, false accusations, or unverified allegations against named individuals.</li>
          <li>• Impersonation of any person, club, or official college body.</li>
          <li>• Explicit, sexually graphic, or illegal content.</li>
        </ul>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-white/5 pt-5">
          <Link to="/submit" className="btn-primary text-sm">
            Share a Confession
          </Link>
          <Link to="/privacy" className="btn-secondary text-sm">
            <Scale className="h-4 w-4" aria-hidden="true" />
            Privacy Policy
          </Link>
        </div>
      </section>
    </div>
  );
}
