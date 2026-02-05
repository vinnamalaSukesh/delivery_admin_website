'use client'
import { faBell, faMoon, faSearch, faSun, faUserCog } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTheme } from 'next-themes';

function Header() {
    const {theme, setTheme} = useTheme();
  return (
    <header className="h-16 ml-15 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 shadow-sm z-10">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
        Platform Overview
        </h2>
        
        <div className="flex items-center gap-4">
        <button className="p-2 text-slate-400 hover:text-brand-600 transition-colors">
            <FontAwesomeIcon icon={faSearch} />
        </button>
        <button className="p-2 text-slate-400 hover:text-brand-600 transition-colors relative">
            <FontAwesomeIcon icon={faBell} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-slate-900"></span>
        </button>
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 text-slate-400 hover:text-brand-600 transition-colors">
            {theme === 'dark' ? <FontAwesomeIcon icon={faSun} /> : <FontAwesomeIcon icon={faMoon} />}
        </button>
        <div className="w-8 h-8 rounded-full bg-brand-100 border border-brand-200 flex items-center justify-center text-brand-700 font-bold text-xs">
            <FontAwesomeIcon icon={faUserCog} />
        </div>
        </div>
    </header>
  )
}

export default Header