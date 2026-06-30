import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from '../ui/ThemeToggle';

const NAV = [
  { path: '/', label: 'APOD', icon: '🪐' },
  { path: '/rover', label: 'Mars Rover', icon: '🚀' },
  { path: '/neo', label: 'Near-Earth Objects', icon: '☄️' },
  { path: '/favorites', label: 'Favorites', icon: '⭐' },
];

export function Header() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[var(--color-bg)]/80" style={{ borderBottom: '1px solid var(--color-border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl no-underline" style={{ color: 'var(--color-text)' }}>
            <span className="text-2xl">🛸</span>
            <span className="hidden sm:inline">Mission Control</span>
          </Link>

          <nav className="flex items-center gap-1">
            {NAV.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                className="px-3 py-2 rounded-lg text-sm font-medium transition-colors no-underline"
                style={{
                  color: location.pathname === path ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  backgroundColor: location.pathname === path ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)' : 'transparent',
                }}
              >
                {label}
              </Link>
            ))}
            <div className="ml-2">
              <ThemeToggle />
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
