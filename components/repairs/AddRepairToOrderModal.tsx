import React, { useState, useMemo, useContext } from 'react';
import { AppStateContext } from '../../App';
import { Repair } from '../../types';
import { MagnifyingGlassIcon, XCircleIcon, PlusCircleIcon } from '../common/Icons';

interface AddRepairToOrderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (selectedRepairs: Repair[]) => void;
}

export const AddRepairToOrderModal: React.FC<AddRepairToOrderModalProps> = ({ isOpen, onClose, onAdd }) => {
    const context = useContext(AppStateContext);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRepairIds, setSelectedRepairIds] = useState<Set<string>>(new Set());

    const repairs = context?.repairs || [];

    const filteredRepairs = useMemo(() => {
        return repairs.filter(repair => 
            repair.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            repair.description.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a,b) => a.name.localeCompare(b.name));
    }, [repairs, searchTerm]);
    
    const handleToggleSelection = (repairId: string) => {
        const newSelection = new Set(selectedRepairIds);
        if (newSelection.has(repairId)) {
            newSelection.delete(repairId);
        } else {
            newSelection.add(repairId);
        }
        setSelectedRepairIds(newSelection);
    };

    const handleAddClick = () => {
        const selectedRepairs = repairs.filter(r => selectedRepairIds.has(r.id));
        onAdd(selectedRepairs);
        setSelectedRepairIds(new Set());
        setSearchTerm('');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="p-4 border-b dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Añadir Reparación del Catálogo</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200">
                        <XCircleIcon className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-4">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <MagnifyingGlassIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                        </div>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white"
                            placeholder="Buscar reparación por nombre o descripción..."
                            autoFocus
                        />
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto p-4">
                    <ul className="space-y-2">
                        {filteredRepairs.map(repair => (
                            <li key={repair.id}>
                                <label
                                    htmlFor={`repair-${repair.id}`}
                                    className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                                        selectedRepairIds.has(repair.id)
                                            ? 'bg-blue-100 dark:bg-blue-900/50 border border-blue-400'
                                            : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-700/50 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    <input
                                        id={`repair-${repair.id}`}
                                        type="checkbox"
                                        checked={selectedRepairIds.has(repair.id)}
                                        onChange={() => handleToggleSelection(repair.id)}
                                        className="w-4 h-4 text-blue-600 bg-slate-100 border-slate-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-slate-800 focus:ring-2 dark:bg-slate-700 dark:border-slate-600"
                                    />
                                    <div className="ml-3 flex-grow">
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">{repair.name}</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">{repair.description}</p>
                                    </div>
                                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                                        {repair.price.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                                    </p>
                                </label>
                            </li>
                        ))}
                         {filteredRepairs.length === 0 && (
                            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                                No se encontraron reparaciones.
                            </div>
                        )}
                    </ul>
                </div>

                <div className="p-4 border-t dark:border-slate-700 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">
                        Cancelar
                    </button>
                    <button
                        onClick={handleAddClick}
                        disabled={selectedRepairIds.size === 0}
                        className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                        <PlusCircleIcon className="h-5 w-5 mr-2" />
                        Añadir ({selectedRepairIds.size})
                    </button>
                </div>
            </div>
        </div>
    );
};
