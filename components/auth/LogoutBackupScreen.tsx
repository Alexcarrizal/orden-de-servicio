import React, { useState, useContext } from 'react';
import { Card } from '../common/Card';
import { AppStateContext } from '../../App';
import { Spinner } from '../common/Spinner';
import { DocumentArrowDownIcon, ArrowRightOnRectangleIcon, XCircleIcon, CheckCircleIcon } from '../common/Icons';

interface LogoutBackupScreenProps {
    onBackupAndLogout: () => void;
    onLogout: () => void;
    onCancel: () => void;
}

export const LogoutBackupScreen: React.FC<LogoutBackupScreenProps> = ({ onBackupAndLogout, onLogout, onCancel }) => {
    const context = useContext(AppStateContext);
    const [isBackingUp, setIsBackingUp] = useState(false);
    const [backupError, setBackupError] = useState('');
    const [backupSuccess, setBackupSuccess] = useState('');

    const handleBackup = async () => {
        if (!context?.handleExport) return;
        setIsBackingUp(true);
        setBackupError('');
        setBackupSuccess('');
        try {
            await context.handleExport();
            setBackupSuccess('Respaldo completado. Saliendo...');
            setTimeout(() => {
                onBackupAndLogout();
            }, 1500);
        } catch (error: any) {
            setBackupError(error.message || 'Ocurrió un error al crear el respaldo.');
            setIsBackingUp(false);
        }
        // No se establece isBackingUp a false en caso de éxito, ya que se cierra la sesión.
    };

    const animationStyle = `
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.3s ease-out forwards;
        }
    `;

    return (
        <div className="fixed inset-0 bg-slate-900 bg-opacity-60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <style>{animationStyle}</style>
            <Card className="shadow-2xl w-full max-w-lg animate-fade-in-up">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Cerrar Sesión y Respaldar</h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-4">
                        Antes de salir, te recomendamos crear un respaldo de seguridad de todos tus datos (órdenes, clientes, catálogo y configuración).
                    </p>
                    <p className="font-semibold text-slate-700 dark:text-slate-300 mt-2">¿Deseas hacerlo ahora?</p>
                </div>

                <div className="mt-8 space-y-4">
                    <button
                        onClick={handleBackup}
                        disabled={isBackingUp}
                        className="w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 disabled:opacity-60 transition-all"
                    >
                        {isBackingUp ? (
                            backupSuccess ? <CheckCircleIcon className="h-5 w-5 mr-2" /> : <Spinner />
                        ) : (
                            <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                        )}
                        {isBackingUp ? (backupSuccess || 'Respaldando...') : 'Respaldar y Salir'}
                    </button>
                    <button
                        onClick={onLogout}
                        disabled={isBackingUp}
                        className="w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 focus:ring-4 focus:ring-red-200 dark:focus:ring-red-800 disabled:opacity-60 transition-all"
                    >
                        <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
                        Salir sin Respaldar
                    </button>
                </div>

                {(backupError) && (
                    <div className="mt-4 text-center">
                        <p className="text-sm text-red-500">{backupError}</p>
                    </div>
                )}

                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-center">
                    <button
                        onClick={onCancel}
                        disabled={isBackingUp}
                        className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 disabled:opacity-50"
                    >
                        <XCircleIcon className="h-5 w-5 mr-2" />
                        Cancelar
                    </button>
                </div>
            </Card>
        </div>
    );
};
