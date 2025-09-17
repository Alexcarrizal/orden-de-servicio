import React, { useState } from 'react';
import { Card } from '../common/Card';
import { checkPin } from '../../services/settingsService';
import { ComputerDesktopIcon, ShieldCheckIcon } from '../common/Icons';

interface PinScreenProps {
  onAuthenticated: () => void;
}

export const PinScreen: React.FC<PinScreenProps> = ({ onAuthenticated }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkPin(pin)) {
      onAuthenticated();
    } else {
      setError('PIN incorrecto. Intente de nuevo.');
      setPin('');
    }
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numeric input
    if (/^\d*$/.test(value)) {
        setPin(value);
        if (error) setError('');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-100 dark:bg-slate-900 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-6">
            <ComputerDesktopIcon className="h-12 w-12 text-blue-600 dark:text-blue-400"/>
        </div>
        <Card className="shadow-2xl dark:shadow-blue-900/20">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Acceso al Sistema</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Ingrese su PIN de 4 dígitos para continuar.</p>
          </div>
          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label htmlFor="pin-input" className="sr-only">PIN</label>
              <input
                id="pin-input"
                name="pin"
                type="password"
                autoComplete="current-password"
                required
                maxLength={4}
                value={pin}
                onChange={handlePinChange}
                className="text-center text-3xl tracking-[1.5em] block w-full rounded-md border-0 py-3 px-4 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:leading-6 bg-white dark:bg-slate-700 dark:ring-slate-600 dark:text-white"
                placeholder="••••"
                autoFocus
              />
            </div>

            {error && <p className="text-center text-sm text-red-500">{error}</p>}
            
            <div>
              <button
                type="submit"
                disabled={pin.length < 4}
                className="flex w-full justify-center items-center rounded-md bg-blue-600 px-3 py-2.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
              >
                <ShieldCheckIcon className="h-5 w-5 mr-2" />
                Entrar
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};
