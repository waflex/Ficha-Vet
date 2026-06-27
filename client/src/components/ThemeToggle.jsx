import { useEffect, useState } from 'react';
import { BsSun, BsMoon } from 'react-icons/bs';
import Cookies from 'js-cookie';

const COOKIE_KEY = 'fichavet_theme';

export function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    const cookie = Cookies.get(COOKIE_KEY);
    if (cookie === 'dark') return true;
    if (cookie === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      Cookies.set(COOKIE_KEY, 'dark', { expires: 365, sameSite: 'Lax' });
    } else {
      root.classList.remove('dark');
      Cookies.set(COOKIE_KEY, 'light', { expires: 365, sameSite: 'Lax' });
    }
  }, [isDark]);

  return [isDark, setIsDark];
}

export function ThemeToggle() {
  const [isDark, setIsDark] = useDarkMode();

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="relative w-12 h-6 rounded-full bg-gray-200 dark:bg-gray-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-medical-400 focus:ring-offset-1"
      aria-label="Toggle dark mode"
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center transition-all duration-300 ${
          isDark ? 'translate-x-6' : 'translate-x-0'
        }`}
      >
        {isDark ? (
          <BsMoon className="text-[10px] text-medical-600" />
        ) : (
          <BsSun className="text-[10px] text-amber-500" />
        )}
      </span>
    </button>
  );
}