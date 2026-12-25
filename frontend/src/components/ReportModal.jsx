import { useEffect, useRef, useState } from 'react';
import { X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { REPORT_REASONS } from '../constants/categories';
import { confessionService } from '../services/api';

export default function ReportModal({ target, confessionId, onClose }) {
  const dialogRef = useRef(null);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (target) {
      setReason(REPORT_REASONS[0]);
      setDetails('');
      setError('');
      setSuccess('');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [target]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!target || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const res =
        target.type === 'comment'
          ? await confessionService.reportComment(confessionId, target.id, { reason, details })
          : await confessionService.report(target.id, { reason, details });
      setSuccess(res.message || 'Report submitted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="report-dialog-title"
      onClose={onClose}
      className="unsaid-dialog w-full max-w-md rounded-2xl border border-purple-500/25 bg-[#120d1d] p-0 text-zinc-100 shadow-2xl"
    >
      <div className="p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 id="report-dialog-title" className="font-display text-lg font-semibold text-white">
              Report {target?.type === 'comment' ? 'Comment' : 'Confession'}
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {success ? (
          <div className="mt-5 space-y-4">
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <p>{success}</p>
            </div>
            <button type="button" onClick={onClose} className="btn-primary w-full text-sm">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="report-reason" className="block text-sm font-medium text-zinc-300">
                Reason for reporting
              </label>
              <select
                id="report-reason"
                name="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0b0813] px-3.5 py-2.5 text-sm text-zinc-100 focus:border-purple-500 focus:outline-none"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-details" className="block text-sm font-medium text-zinc-300">
                Additional context <span className="text-zinc-500">(optional)</span>
              </label>
              <textarea
                id="report-details"
                name="details"
                rows={3}
                maxLength={500}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share any details that help moderators review this..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0b0813] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-purple-500 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary text-sm">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-primary text-sm">
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
