import { useState, useEffect } from 'react';

const IS_DEMO_KEY = !import.meta.env.VITE_NASA_API_KEY || import.meta.env.VITE_NASA_API_KEY === 'DEMO_KEY';

export function ApiKeyBanner() {
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem('nasa-banner-dismissed') === 'true');

  useEffect(() => {
    if (dismissed) sessionStorage.setItem('nasa-banner-dismissed', 'true');
  }, [dismissed]);

  if (!IS_DEMO_KEY || dismissed) return null;

  return (
    <div className="mb-6 px-4 py-3 rounded-xl text-sm flex items-start gap-3" style={{ backgroundColor: 'rgba(234, 179, 8, 0.1)', border: '1px solid rgba(234, 179, 8, 0.3)' }}>
      <svg className="w-5 h-5 shrink-0 mt-0.5 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
      <div className="flex-1">
        <span className="font-medium">Using DEMO_KEY — </span>
        <span style={{ color: 'var(--color-text-secondary)' }}>
          Rate-limited to 30 requests/hour.{' '}
          <a href="https://api.nasa.gov/" target="_blank" rel="noopener noreferrer" className="font-medium underline" style={{ color: 'var(--color-primary)' }}>
            Get a free API key
          </a> and set it in <code className="text-xs px-1 py-0.5 rounded" style={{ backgroundColor: 'var(--color-surface)' }}>.env</code>
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 w-6 h-6 rounded flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10"
        aria-label="Dismiss"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
