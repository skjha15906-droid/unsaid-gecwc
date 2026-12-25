import { CATEGORIES } from '../constants/categories';

export default function CategoryFilter({ selected, onChange }) {
  const allCategories = ['All', ...CATEGORIES];

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      {allCategories.map((cat) => {
        const active = selected === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onChange(cat)}
            aria-pressed={active}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
              active
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md shadow-purple-900/30'
                : 'border border-white/10 bg-white/5 text-zinc-400 hover:border-purple-400/30 hover:text-zinc-100'
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
