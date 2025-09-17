import React, { useState, useContext, useEffect } from 'react';
import { AppStateContext } from '../../App';
import { Repair } from '../../types';
import { Card } from '../common/Card';
import { Spinner } from '../common/Spinner';
import { TagIcon, PlusCircleIcon, PencilIcon, TrashIcon, XCircleIcon, CheckCircleIcon, CurrencyDollarIcon } from '../common/Icons';

const RepairModal: React.FC<{
    repair: Repair | null;
    onClose: () => void;
    onSave: (repair: Omit<Repair, 'id'> | Repair) => void;
}> = ({ repair, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState(0);

    useEffect(() => {
        setName(repair?.name || '');
        setDescription(repair?.description || '');
        setPrice(repair?.price || 0);
    }, [repair]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const repairData = { name, description, price };
        if (repair) {
            onSave({ ...repair, ...repairData });
        } else {
            onSave(repairData);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                            {repair ? 'Editar Reparación' : 'Nueva Reparación'}
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nombre del Servicio/Reparación</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} required className="block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600 bg-white dark:bg-slate-700 dark:text-white dark:ring-slate-600" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Descripción Breve</label>
                                <textarea value={description} onChange={e => setDescription(e.target.value)} required rows={3} className="block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600 bg-white dark:bg-slate-700 dark:text-white dark:ring-slate-600" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Precio ($)</label>
                                <input type="number" value={price} onChange={e => setPrice(parseFloat(e.target.value) || 0)} required min="0" step="0.01" className="block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600 bg-white dark:bg-slate-700 dark:text-white dark:ring-slate-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 flex justify-end gap-3 rounded-b-lg">
                        <button type="button" onClick={onClose} className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">
                           <XCircleIcon className="h-5 w-5 mr-2"/> Cancelar
                        </button>
                        <button type="submit" className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700">
                           <CheckCircleIcon className="h-5 w-5 mr-2"/> Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const RepairList: React.FC = () => {
    const context = useContext(AppStateContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRepair, setEditingRepair] = useState<Repair | null>(null);

    const repairs = context?.repairs || [];
    const handleSave = context?.handleSaveRepair;
    const handleDelete = context?.handleDeleteRepair;

    if (!context) return <Spinner />;

    const openModalForNew = () => {
        setEditingRepair(null);
        setIsModalOpen(true);
    };

    const openModalForEdit = (repair: Repair) => {
        setEditingRepair(repair);
        setIsModalOpen(true);
    };

    const onSaveRepair = (repairData: Omit<Repair, 'id'> | Repair) => {
        handleSave?.(repairData);
        setIsModalOpen(false);
    };
    
    const onDeleteRepair = (id: string) => {
        if (window.confirm("¿Estás seguro de que quieres eliminar esta reparación del catálogo?")) {
            handleDelete?.(id);
        }
    };
    
    return (
        <div className="p-4 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
                    <TagIcon className="h-7 w-7 mr-3 text-blue-600 dark:text-blue-400" />
                    Catálogo de Reparaciones y Servicios
                </h1>
                <button
                    onClick={openModalForNew}
                    className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
                >
                    <PlusCircleIcon className="h-5 w-5 mr-2" />
                    Añadir Reparación
                </button>
            </div>

            <Card>
                {repairs.length > 0 ? (
                    <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                        {repairs.map(repair => (
                            <li key={repair.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex-1">
                                    <p className="font-semibold text-slate-800 dark:text-slate-200">{repair.name}</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{repair.description}</p>
                                </div>
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                     <div className="flex-1 sm:flex-none flex items-center justify-center text-lg font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-700 px-4 py-2 rounded-lg">
                                        <CurrencyDollarIcon className="h-5 w-5 mr-2 text-green-600 dark:text-green-400"/>
                                        {repair.price.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => openModalForEdit(repair)} className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400" aria-label="Editar">
                                            <PencilIcon className="h-5 w-5" />
                                        </button>
                                        <button onClick={() => onDeleteRepair(repair.id)} className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-500" aria-label="Eliminar">
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                     <div className="text-center py-12">
                        <TagIcon className="mx-auto h-12 w-12 text-slate-400" />
                        <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-200">No hay reparaciones en el catálogo</h3>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Comienza añadiendo tu primer servicio o reparación.</p>
                        <div className="mt-6">
                           <button
                                onClick={openModalForNew}
                                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                            >
                                <PlusCircleIcon className="h-5 w-5 mr-2" />
                                Añadir Reparación
                            </button>
                        </div>
                    </div>
                )}
            </Card>

            {isModalOpen && <RepairModal repair={editingRepair} onClose={() => setIsModalOpen(false)} onSave={onSaveRepair} />}
        </div>
    );
};
