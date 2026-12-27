export default function BrandLogo({ size = 'md' }) {
  const dims = size === 'sm' ? 'h-8 w-8 rounded-xl' : 'h-9 w-9 rounded-xl';

  return (
    <div
      className={`flex ${dims} items-center justify-center overflow-hidden shadow-lg shadow-purple-900/40`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <defs>
          <linearGradient id="unsaidLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9333ea" />
            <stop offset="50%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#unsaidLogoGrad)" />
        <path
          d="M18 20C18 16.6863 20.6863 14 24 14H40C43.3137 14 46 16.6863 46 20V34C46 37.3137 43.3137 40 40 40H30L22 48V40H24C20.6863 40 18 37.3137 18 34V20Z"
          fill="#07050c"
          fillOpacity="0.25"
        />
        <path
          d="M24 21V30C24 34.4183 27.5817 38 32 38C36.4183 38 40 34.4183 40 30V21"
          stroke="#ffffff"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="21" r="2.5" fill="#ffffff" />
      </svg>
    </div>
  );
}
