import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { useThemeStore } from '../../store/themeStore';
import { useEffect } from 'react';

export function Layout() {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Header />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <footer className="py-6 text-center text-sm" style={{ color: 'var(--color-text-secondary)', borderTop: '1px solid var(--color-border)' }}>
        <p>Powered by NASA API &middot; Mission Control Dashboard</p>
      </footer>
    </div>
  );
}
