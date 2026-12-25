export default function LegalPage({ type }) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="glass-card space-y-5 p-6 sm:p-8">
        <h1 className="font-display text-3xl font-bold text-white">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
        </h1>
        {isPrivacy ? (
          <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
            <p>
              UNSAID – GECWC is designed to minimize data collection. Confessions and comments do
              not require accounts, names, emails, or student IDs.
            </p>
            <p>
              We use an HTTP-only anonymous session cookie solely to prevent duplicate likes,
              dislikes, and reports. We do not store raw IP addresses in our application database
              for routine analytics.
            </p>
            <p>
              Please note that underlying hosting providers and network infrastructure may maintain
              temporary operational logs for DDoS mitigation and security; we cannot promise
              absolute technical anonymity.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
            <p>
              By submitting content to UNSAID – GECWC, you agree not to post harassment, threats,
              hate speech, personal information, defamation, impersonation, or illegal material.
            </p>
            <p>
              All submissions are subject to moderator approval and may be rejected or removed at
              any time if they violate community guidelines or are reported by users.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
