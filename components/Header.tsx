import React, { useContext } from 'react';
import { UserRole } from '../types';
import { USER_ROLES } from '../constants';
import { UserCircleIcon, SunIcon, MoonIcon } from './common/Icons';
import { AppStateContext } from '../App';

interface HeaderProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  workshopName: string;
}

const ThemeSwitcher: React.FC = () => {
    const context = useContext(AppStateContext);

    if (!context) return null;
    const { theme, toggleTheme } = context;

    return (
        <button
            onClick={toggleTheme}
            aria-label={`Activar modo ${theme === 'light' ? 'oscuro' : 'claro'}`}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
            {theme === 'light' ? (
                <MoonIcon className="h-5 w-5" />
            ) : (
                <SunIcon className="h-5 w-5" />
            )}
        </button>
    );
}

export const Header: React.FC<HeaderProps> = ({ currentRole, setCurrentRole, workshopName }) => {
  return (
    <header className="bg-white dark:bg-slate-800 shadow-md dark:border-b dark:border-slate-700 p-4 flex justify-between items-center h-[65px]">
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{workshopName}</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Gestión de Órdenes de Servicio</p>
      </div>
      <div className="flex items-center space-x-2 sm:space-x-4">
         <ThemeSwitcher />
         <div className="flex items-center space-x-2">
            <UserCircleIcon className="h-6 w-6 text-slate-500 dark:text-slate-400" />
            <span className="hidden sm:inline text-slate-600 dark:text-slate-300">Rol:</span>
         </div>
        <select
          id="role-switcher"
          value={currentRole}
          onChange={(e) => setCurrentRole(e.target.value as UserRole)}
          className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
        >
          {USER_ROLES.map(role => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>
    </header>
  );
};