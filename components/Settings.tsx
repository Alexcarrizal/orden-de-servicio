import React, { useState, useContext, useEffect, useRef } from 'react';
import { AppStateContext } from '../App';
import { Card } from './common/Card';
import { WorkshopSettings } from '../types';
import { Spinner } from './common/Spinner';
import { CheckCircleIcon, ShieldCheckIcon, DocumentArrowDownIcon, DocumentArrowUpIcon, TrashIcon, PencilIcon, PlusCircleIcon, XCircleIcon } from './common/Icons';

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className="block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white dark:bg-slate-700 dark:text-white dark:ring-slate-600 dark:placeholder-slate-400" />
);

const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h3 className="text-lg font-medium leading-6 text-slate-900 dark:text-slate-100">{title}</h3>
        <div className="mt-4 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            {children}
        </div>
    </div>
);

const FormField: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({ label, children, className = 'sm:col-span-6' }) => (
    <div className={className}>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
        {children}
    </div>
);


export const Settings: React.FC = () => {
    const context = useContext(AppStateContext);
    const [settings, setSettings] = useState<WorkshopSettings | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const [currentPin, setCurrentPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmNewPin, setConfirmNewPin] = useState('');
    const [pinError, setPinError] = useState('');
    const [isSavingPin, setIsSavingPin] = useState(false);
    const [pinSuccess, setPinSuccess] = useState('');
    
    const [isBackingUp, setIsBackingUp] = useState(false);
    const [isRestoring, setIsRestoring] = useState(false);
    const [backupError, setBackupError] = useState('');
    const [backupSuccess, setBackupSuccess] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // New state for technicians
    const [technicians, setTechnicians] = useState<string[]>([]);
    const [newTechnicianName, setNewTechnicianName] = useState('');
    const [editingTechnician, setEditingTechnician] = useState<{ index: number; name: string } | null>(null);
    const [isSavingTechnicians, setIsSavingTechnicians] = useState(false);
    const [technicianSuccess, setTechnicianSuccess] = useState(false);

    useEffect(() => {
        if (context?.workshopSettings) {
            setSettings(context.workshopSettings);
            setTechnicians(context.workshopSettings.technicians || []); // Initialize technicians
        }
    }, [context?.workshopSettings]);

    if (!context || !settings) {
        return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(prev => prev ? { ...prev, [name]: value } : null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (settings && context.saveWorkshopSettings) {
            setIsSaving(true);
            context.saveWorkshopSettings(settings);
            setTimeout(() => {
                setIsSaving(false);
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 2000);
            }, 500);
        }
    };
    
    const handlePinSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPinError('');
        setPinSuccess('');
        setIsSavingPin(true);

        if (!context?.checkPin(currentPin)) {
            setPinError('El PIN actual es incorrecto.');
            setIsSavingPin(false);
            return;
        }
        if (!/^\d{4}$/.test(newPin)) {
            setPinError('El nuevo PIN debe contener exactamente 4 dígitos.');
            setIsSavingPin(false);
            return;
        }
        if (newPin !== confirmNewPin) {
            setPinError('Los nuevos PIN no coinciden.');
            setIsSavingPin(false);
            return;
        }

        context.savePin(newPin);
        
        setTimeout(() => {
            setPinSuccess('¡PIN actualizado con éxito!');
            setCurrentPin('');
            setNewPin('');
            setConfirmNewPin('');
            setIsSavingPin(false);
            setTimeout(() => setPinSuccess(''), 3000);
        }, 500);
    };

    // --- Technician Handlers ---
    const handleAddTechnician = () => {
        const trimmedName = newTechnicianName.trim();
        if (trimmedName && !technicians.includes(trimmedName)) {
            setTechnicians([...technicians, trimmedName]);
            setNewTechnicianName('');
        }
    };

    const handleDeleteTechnician = (indexToDelete: number) => {
        if (window.confirm(`¿Estás seguro de que quieres eliminar a este técnico? Esta acción no se puede deshacer.`)) {
            setTechnicians(technicians.filter((_, index) => index !== indexToDelete));
        }
    };

    const handleSaveEditedTechnician = () => {
        if (!editingTechnician || !editingTechnician.name.trim()) return;
        const updatedTechnicians = [...technicians];
        updatedTechnicians[editingTechnician.index] = editingTechnician.name.trim();
        setTechnicians(updatedTechnicians);
        setEditingTechnician(null);
    };
    
    const handleSaveTechnicians = () => {
        if (settings && context.saveWorkshopSettings) {
            setIsSavingTechnicians(true);
            context.saveWorkshopSettings({ ...settings, technicians });
            setTimeout(() => {
                setIsSavingTechnicians(false);
                setTechnicianSuccess(true);
                setTimeout(() => setTechnicianSuccess(false), 2000);
            }, 500);
        }
    };
    
    const handleExportClick = async () => {
        if (!context?.handleExport) return;
        setIsBackingUp(true);
        setBackupError('');
        setBackupSuccess('');
        try {
            await context.handleExport();
            setBackupSuccess('Respaldo exportado con éxito.');
        } catch (error: any) {
            setBackupError(error.message || 'Error al exportar.');
        } finally {
            setIsBackingUp(false);
            setTimeout(() => setBackupSuccess(''), 4000);
        }
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };
    
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !context?.handleImport) return;

        setIsRestoring(true);
        setBackupError('');
        setBackupSuccess('');
        try {
            await context.handleImport(file);
            setBackupSuccess('Datos restaurados con éxito. La aplicación se recargará con la nueva información.');
        } catch (error: any) {
            setBackupError(error.message || 'Error al importar.');
        } finally {
            setIsRestoring(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
             setTimeout(() => setBackupSuccess(''), 4000);
        }
    };

    return (
        <div className="p-4 sm:p-6 space-y-6">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Configuración</h1>
            <Card className="mb-6">
                <form onSubmit={handleSubmit} className="space-y-8">
                    <FormSection title="Información del Taller">
                        <FormField label="Nombre del Taller" className="sm:col-span-4">
                            <Input name="name" value={settings.name} onChange={handleChange} required />
                        </FormField>
                        <FormField label="Dirección" className="sm:col-span-6">
                            <Input name="address" value={settings.address} onChange={handleChange} required />
                        </FormField>
                        <FormField label="Teléfono" className="sm:col-span-3">
                            <Input type="tel" name="phone" value={settings.phone} onChange={handleChange} required />
                        </FormField>
                        <FormField label="Página Web" className="sm:col-span-3">
                            <Input type="url" name="website" value={settings.website} onChange={handleChange} />
                        </FormField>
                    </FormSection>

                    <div className="pt-5 mt-8 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex items-center justify-center w-48 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed"
                        >
                            {isSaving ? <Spinner /> : (showSuccess ? <><CheckCircleIcon className="h-5 w-5 mr-2" /><span>¡Guardado!</span></> : 'Guardar Cambios')}
                        </button>
                    </div>
                </form>
            </Card>

            <Card className="mb-6">
                <FormSection title="Gestionar Técnicos">
                    <div className="sm:col-span-6">
                        <ul className="space-y-3">
                            {technicians.map((tech, index) => (
                                <li key={index} className="flex items-center justify-between p-2 rounded-md bg-slate-50 dark:bg-slate-700/50">
                                    {editingTechnician?.index === index ? (
                                        <div className="flex-grow flex items-center gap-2">
                                            <Input 
                                                type="text" 
                                                value={editingTechnician.name} 
                                                onChange={e => setEditingTechnician({ ...editingTechnician, name: e.target.value })} 
                                                autoFocus
                                                onKeyDown={e => e.key === 'Enter' && handleSaveEditedTechnician()}
                                            />
                                            <button onClick={handleSaveEditedTechnician} className="p-2 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300">
                                                <CheckCircleIcon className="h-5 w-5" />
                                            </button>
                                            <button onClick={() => setEditingTechnician(null)} className="p-2 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300">
                                                <XCircleIcon className="h-5 w-5" />
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <span className="text-slate-800 dark:text-slate-200">{tech}</span>
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => setEditingTechnician({ index, name: tech })} className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400">
                                                    <PencilIcon className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleDeleteTechnician(index)} className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-500">
                                                    <TrashIcon className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                     <div className="sm:col-span-6 border-t border-slate-200 dark:border-slate-700 pt-4 mt-4">
                        <FormField label="Añadir Nuevo Técnico" className="sm:col-span-4">
                            <div className="flex items-center gap-2">
                                <Input 
                                    type="text" 
                                    value={newTechnicianName} 
                                    onChange={e => setNewTechnicianName(e.target.value)} 
                                    placeholder="Nombre del técnico"
                                    onKeyDown={e => e.key === 'Enter' && handleAddTechnician()}
                                />
                                <button type="button" onClick={handleAddTechnician} className="flex-shrink-0 flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800">
                                    <PlusCircleIcon className="h-5 w-5 mr-2" />
                                    Añadir
                                </button>
                            </div>
                        </FormField>
                    </div>
                </FormSection>
                <div className="pt-5 mt-8 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                    <button
                        type="button"
                        onClick={handleSaveTechnicians}
                        disabled={isSavingTechnicians}
                        className="flex items-center justify-center w-56 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed"
                    >
                        {isSavingTechnicians ? <Spinner /> : (technicianSuccess ? <><CheckCircleIcon className="h-5 w-5 mr-2" /><span>¡Técnicos Guardados!</span></> : 'Guardar Lista de Técnicos')}
                    </button>
                </div>
            </Card>

            <Card className="mb-6">
                <form onSubmit={handlePinSubmit} className="space-y-8">
                    <FormSection title="Cambiar PIN de Acceso">
                        <FormField label="PIN Actual" className="sm:col-span-2">
                           <Input type="password" value={currentPin} onChange={e => setCurrentPin(e.target.value)} maxLength={4} required />
                        </FormField>
                        <FormField label="Nuevo PIN (4 dígitos)" className="sm:col-span-2">
                           <Input type="password" value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g,''))} maxLength={4} required/>
                        </FormField>
                        <FormField label="Confirmar Nuevo PIN" className="sm:col-span-2">
                           <Input type="password" value={confirmNewPin} onChange={e => setConfirmNewPin(e.target.value.replace(/\D/g,''))} maxLength={4} required/>
                        </FormField>
                        {(pinError || pinSuccess) && (
                            <div className="sm:col-span-6">
                                {pinError && <p className="text-sm text-red-600 dark:text-red-400">{pinError}</p>}
                                {pinSuccess && <p className="text-sm text-green-600 dark:text-green-400">{pinSuccess}</p>}
                            </div>
                        )}
                    </FormSection>
                    
                     <div className="pt-5 mt-8 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                        <button
                            type="submit"
                            disabled={isSavingPin}
                            className="flex items-center justify-center w-48 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed"
                        >
                            {isSavingPin ? <Spinner /> : <><ShieldCheckIcon className="h-5 w-5 mr-2" /><span>Cambiar PIN</span></> }
                        </button>
                    </div>
                </form>
            </Card>
            
            <Card>
                <FormSection title="Respaldo y Restauración de Datos">
                    <div className="sm:col-span-6">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                            Crea un respaldo de todas tus órdenes, clientes y configuraciones en un archivo Excel.
                            Puedes usar este archivo para restaurar tus datos en cualquier momento.
                            <strong className="block mt-2">Atención:</strong> Restaurar desde un archivo reemplazará <strong className="text-red-600 dark:text-red-400">TODOS</strong> los datos actuales.
                        </p>
                    </div>
                    <div className="sm:col-span-6 flex flex-col sm:flex-row gap-4">
                        <button
                            type="button"
                            onClick={handleExportClick}
                            disabled={isBackingUp || isRestoring}
                            className="flex items-center justify-center w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                        >
                            {isBackingUp ? <Spinner /> : <DocumentArrowDownIcon className="h-5 w-5 mr-2"/>}
                            Exportar a Excel (Respaldo)
                        </button>
                        <button
                            type="button"
                            onClick={handleImportClick}
                            disabled={isRestoring || isBackingUp}
                            className="flex items-center justify-center w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-orange-500 border border-transparent rounded-md shadow-sm hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
                        >
                            {isRestoring ? <Spinner /> : <DocumentArrowUpIcon className="h-5 w-5 mr-2"/>}
                            Importar desde Excel (Restaurar)
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".xlsx, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            className="hidden"
                        />
                    </div>
                     {(backupError || backupSuccess) && (
                        <div className="sm:col-span-6 mt-4">
                            {backupError && <p className="text-sm text-red-600 dark:text-red-400">{backupError}</p>}
                            {backupSuccess && <p className="text-sm text-green-600 dark:text-green-400">{backupSuccess}</p>}
                        </div>
                    )}
                </FormSection>
            </Card>
        </div>
    );
};