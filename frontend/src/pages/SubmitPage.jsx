import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import { confessionService } from '../services/api';

export default function SubmitPage() {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [content, setContent] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [captcha, setCaptcha] = useState({ question: '', token: '' });
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [loadingCaptcha, setLoadingCaptcha] = useState(true);

  const [touchedContent, setTouchedContent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function loadCaptcha() {
    setLoadingCaptcha(true);
    try {
      const data = await confessionService.getCaptcha();
      setCaptcha(data);
      setCaptchaAnswer('');
    } catch {
      setError('Failed to load security challenge. Please refresh.');
    } finally {
      setLoadingCaptcha(false);
    }
  }

  useEffect(() => {
    loadCaptcha();
  }, []);

  const trimmedLength = content.trim().length;
  const contentError =
    touchedContent && (trimmedLength < 10 || trimmedLength > 1500)
      ? 'Confession must be between 10 and 1500 characters.'
      : '';

  async function handleSubmit(e) {
    e.preventDefault();
    setTouchedContent(true);
    setError('');
    setSuccessMsg('');

    if (trimmedLength < 10 || trimmedLength > 1500) {
      setError('Confession must be between 10 and 1500 characters.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the community guidelines before submitting.');
      return;
    }
    if (!captchaAnswer.trim()) {
      setError('Please solve the quick verification question.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await confessionService.create({
        category,
        content: content.trim(),
        agreedToGuidelines: true,
        captchaToken: captcha.token,
        captchaAnswer: captchaAnswer.trim(),
      });
      setSuccessMsg(
        res.message ||
          'Your confession has been submitted successfully. It will appear after admin approval.'
      );
      setContent('');
      setTouchedContent(false);
      setAgreed(false);
      loadCaptcha();
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please check your input.');
      loadCaptcha();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-medium text-purple-200">
          <Lock className="h-3.5 w-3.5 text-fuchsia-400" aria-hidden="true" />
          100% Identity-Free Form
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          Share Your Confession
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          We never ask for your name, phone number, email, or student ID. Every submission is
          reviewed by a human moderator before publishing.
        </p>
      </div>

      <div className="glass-card mt-8 p-6 sm:p-8">
        {successMsg ? (
          <div className="space-y-6 py-4 text-center" role="status" aria-live="polite">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                Submission Received
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-emerald-200">{successMsg}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSuccessMsg('')}
                className="btn-primary text-sm"
              >
                Submit Another Confession
              </button>
              <Link to="/explore" className="btn-secondary text-sm">
                Browse Approved Feed
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Category */}
            <div>
              <label htmlFor="confession-category" className="block text-sm font-medium text-zinc-200">
                Category <span className="text-pink-400">*</span>
              </label>
              <select
                id="confession-category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b0813] px-4 py-3 text-sm text-zinc-100 focus:border-purple-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Confession Text */}
            <div>
              <label htmlFor="confession-content" className="block text-sm font-medium text-zinc-200">
                Your Confession <span className="text-pink-400">*</span>
              </label>
              <textarea
                id="confession-content"
                name="content"
                rows={6}
                minLength={10}
                maxLength={1500}
                required
                aria-invalid={Boolean(contentError)}
                aria-describedby="confession-help"
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (error) setError('');
                }}
                onBlur={() => setTouchedContent(true)}
                placeholder="Write what you've been wanting to say... (Remember: do not include real names, phone numbers, or personal details.)"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b0813] px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-purple-500 focus:outline-none"
              />
              <div id="confession-help" className="mt-1.5 flex items-center justify-between text-xs">
                <span className={contentError ? 'text-rose-400' : 'text-zinc-500'}>
                  {contentError || 'Minimum 10 characters, maximum 1500 characters.'}
                </span>
                <span
                  className={
                    trimmedLength > 1500
                      ? 'text-rose-400'
                      : trimmedLength >= 10
                        ? 'text-emerald-400'
                        : 'text-zinc-500'
                  }
                >
                  {content.length}/1500
                </span>
              </div>
            </div>

            {/* CAPTCHA */}
            <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="captcha-answer" className="text-sm font-medium text-zinc-200">
                  Spam Protection Check <span className="text-pink-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={loadCaptcha}
                  disabled={loadingCaptcha}
                  className="inline-flex items-center gap-1 text-xs text-purple-300 hover:text-purple-200"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingCaptcha ? 'animate-spin' : ''}`} />
                  New question
                </button>
              </div>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="rounded-lg border border-white/10 bg-[#0b0813] px-4 py-2.5 font-mono text-sm font-semibold text-purple-200">
                  {loadingCaptcha ? 'Loading...' : captcha.question}
                </div>
                <input
                  id="captcha-answer"
                  name="captchaAnswer"
                  type="text"
                  inputMode="numeric"
                  required
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  placeholder="Enter answer"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0813] px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-purple-500 focus:outline-none sm:w-40"
                />
              </div>
            </div>

            {/* Guidelines Checkbox */}
            <div className="flex items-start gap-3">
              <input
                id="agree-guidelines"
                name="agreedToGuidelines"
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-white/20 bg-[#0b0813] accent-purple-500"
              />
              <label htmlFor="agree-guidelines" className="text-xs leading-relaxed text-zinc-300">
                I confirm this confession follows the{' '}
                <Link to="/about" className="text-purple-300 underline hover:text-purple-200">
                  Community Guidelines
                </Link>{' '}
                and contains no personal information, harassment, threats, or defamation.
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 text-sm"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Submitting Anonymously...' : 'Submit Confession Anonymously'}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-purple-400" aria-hidden="true" />
              Submissions enter a private moderation queue and are never published automatically.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
