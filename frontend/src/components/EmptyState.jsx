import { Link } from 'react-router-dom';
import { Ghost, PenLine } from 'lucide-react';

export default function EmptyState({
  title = 'No confessions found',
  description = 'Be the first to share a story in this space.',
  showAction = true,
}) {
  return (
    <div className="glass-card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400">
        <Ghost className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-zinc-400">{description}</p>
      {showAction && (
        <Link to="/submit" className="btn-primary mt-5 text-sm">
          <PenLine className="h-4 w-4" aria-hidden="true" />
          Share Your Confession
        </Link>
      )}
    </div>
  );
}
