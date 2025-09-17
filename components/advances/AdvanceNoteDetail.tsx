import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import { AdvanceNoteWithClient, UserRole, Client } from '../../types';
import { Card } from '../common/Card';
import { generateAdvanceNotePdf } from '../../services/pdfService';
import { Spinner } from '../common/Spinner';
import { ArrowLeftIcon, CheckCircleIcon, XCircleIcon, PrinterIcon, PencilIcon, TrashIcon } from '../common/Icons';
import { AppStateContext } from '../../App';

interface AdvanceNoteDetailProps {
  note: AdvanceNoteWithClient | null;
  onClose: () => void;
  onSave: (note: AdvanceNoteWithClient, user: UserRole) => void;
  onDelete: (id: string) => void;
  currentRole: UserRole;
  isSaving: boolean;
}

// Re-using these components from OrderDetail, assuming they are exported or moved to common
const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className="block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white dark:bg-slate-900 dark:ring-slate-600 dark:text-white dark:placeholder-slate-400 disabled:bg-slate-100 disabled:dark:bg-slate-700 disabled:cursor-not-allowed" />
);

const TextArea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea {...props} className="block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white dark:bg-slate-900 dark:ring-slate-600 dark:text-white dark:placeholder-slate-400 disabled:bg-slate-100 disabled:dark:bg-slate-700 disabled:cursor-not-allowed" />
);

const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mt-6">
        <h3 className="text-lg font-medium leading-6 text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 pb-2 mb-4">{title}</h3>
        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            {children}
        </div>
    </div>
);

const FormField: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({ label, children, className = 'sm:col-span-3' }) => (
    <div className={className}>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
        {children}
    </div>
);

const capitalizeFirstLetter = (str: string) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
};


export const AdvanceNoteDetail: React.FC<AdvanceNoteDetailProps> = ({ note, onClose, onSave, onDelete, currentRole, isSaving }) => {
    const context = useContext(AppStateContext);
    const isNewNote = note === null;
    const [isEditing, setIsEditing] = useState(isNewNote);

    const [client, setClient] = useState<Omit<Client, 'id' | 'visitCount'>>({ name: '', phone: '', email: '' });
    const [concept, setConcept] = useState('');
    const [totalAmount, setTotalAmount] = useState(0);
    const [advanceAmount, setAdvanceAmount] = useState(0);
    
    // State for client search
    const [clientSearch, setClientSearch] = useState('');
    const [showClientList, setShowClientList] = useState(false);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const clientSearchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (note) {
            setClient(note.client);
            setConcept(note.concept);
            setTotalAmount(note.totalAmount);
            setAdvanceAmount(note.advanceAmount);
        } else {
            // Reset form for a new note
            setClient({ name: '', phone: '', email: '' });
            setConcept('');
            setTotalAmount(0);
            setAdvanceAmount(0);
            setSelectedClient(null);
        }
        
        if (!isNewNote) {
            setIsEditing(false);
        }
    }, [note]);
    
    // Close client search dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (clientSearchRef.current && !clientSearchRef.current.contains(event.target as Node)) {
                setShowClientList(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [clientSearchRef]);

    const filteredClients = useMemo(() => {
        if (!clientSearch || !context?.clients) return [];
        const searchLower = clientSearch.toLowerCase();
        return context.clients.filter(c =>
            c.name.toLowerCase().includes(searchLower) || c.phone.includes(searchLower)
        ).slice(0, 5);
    }, [clientSearch, context?.clients]);

    const handleClientNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newName = capitalizeFirstLetter(e.target.value);
        setClient(c => ({...c, name: newName}));
        setClientSearch(newName);
        setSelectedClient(null); // Deselect if user types again
        if (!showClientList) setShowClientList(true);
    };

    const handleSelectClient = (selected: Client) => {
        setClient({ name: selected.name, phone: selected.phone, email: selected.email });
        setSelectedClient(selected);
        setClientSearch('');
        setShowClientList(false);
    };

    const handleSave = () => {
        const noteData: AdvanceNoteWithClient = {
            id: note?.id || '',
            date: note?.date || new Date().toISOString(),
            history: note?.history || [],
            clientId: note?.clientId || (isNewNote && selectedClient ? selectedClient.id : ''),
            client: {
                id: note?.client.id || (isNewNote && selectedClient ? selectedClient.id : ''),
                visitCount: note?.client.visitCount || (isNewNote && selectedClient ? selectedClient.visitCount : 0),
                ...client
            },
            concept,
            totalAmount,
            advanceAmount,
        };
        onSave(noteData, currentRole);
    };
    
    const handlePrint = () => {
        if (note && context?.workshopSettings) {
            generateAdvanceNotePdf(note, context.workshopSettings);
        }
    };
    
    const handleDelete = () => {
        if (note && window.confirm(`¿Estás seguro de que quieres eliminar la nota de anticipo ${note.id}? Esta acción no se puede deshacer.`)) {
            onDelete(note.id);
        }
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        if (note) {
            setConcept(note.concept);
            setTotalAmount(note.totalAmount);
            setAdvanceAmount(note.advanceAmount);
        }
    }
    
    const remainingBalance = totalAmount - advanceAmount;
    const canEditClient = currentRole !== UserRole.Technician || isNewNote;

    return (
        <div className="p-4 sm:p-6">
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <button onClick={onClose} className="flex items-center text-sm text-blue-600 hover:underline dark:text-blue-400">
                        <ArrowLeftIcon className="h-4 w-4 mr-1" /> Volver a la lista
                    </button>
                    {!isNewNote && note && <span className="text-lg font-bold text-slate-700 dark:text-slate-300">{note.id}</span>}
                </div>
                
                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                    <FormSection title="Información del Cliente">
                        <FormField label="Nombre Completo">
                            {isNewNote ? (
                                <div className="relative" ref={clientSearchRef}>
                                    <Input type="text" value={client.name} onChange={handleClientNameChange} onFocus={() => setShowClientList(true)} disabled={!canEditClient} required autoComplete="off" placeholder="Escribe para buscar o añadir" />
                                    {showClientList && filteredClients.length > 0 && (
                                        <ul className="absolute z-10 w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-lg max-h-60 overflow-y-auto mt-1">
                                            {filteredClients.map(c => (
                                                <li key={c.id} onClick={() => handleSelectClient(c)} className="cursor-pointer p-3 hover:bg-slate-100 dark:hover:bg-slate-700">
                                                    <p className="font-semibold text-slate-800 dark:text-slate-200">{c.name}</p>
                                                    <p className="text-sm text-slate-500 dark:text-slate-400">{c.phone}</p>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ) : (
                                <Input type="text" value={client.name} onChange={e => setClient(c => ({...c, name: capitalizeFirstLetter(e.target.value)}))} disabled={!canEditClient} required />
                            )}
                        </FormField>
                        <FormField label="Teléfono"><Input type="tel" value={client.phone} onChange={e => setClient(c => ({...c, phone: e.target.value}))} disabled={!canEditClient} required/></FormField>
                        <FormField label="Correo Electrónico"><Input type="email" value={client.email} onChange={e => setClient(c => ({...c, email: e.target.value}))} disabled={!canEditClient} /></FormField>
                    </FormSection>

                    <FormSection title="Detalles del Anticipo">
                        <FormField label="Concepto del Anticipo" className="sm:col-span-6">
                            <TextArea rows={3} value={concept} onChange={e => setConcept(capitalizeFirstLetter(e.target.value))} disabled={!isEditing} required placeholder="Ej: Anticipo para refacción de pantalla de iPhone 13 Pro."/>
                        </FormField>
                        <FormField label="Monto Total ($)" className="sm:col-span-2">
                           <Input type="number" value={totalAmount} onChange={e => setTotalAmount(parseFloat(e.target.value) || 0)} disabled={!isEditing} min="0" />
                        </FormField>
                        <FormField label="Anticipo Recibido ($)" className="sm:col-span-2">
                           <Input type="number" value={advanceAmount} onChange={e => setAdvanceAmount(parseFloat(e.target.value) || 0)} disabled={!isEditing} min="0" />
                        </FormField>
                        <FormField label="Saldo Restante ($)" className="sm:col-span-2">
                            <div className="px-3 py-1.5 h-full flex items-center rounded-md bg-slate-100 dark:bg-slate-700/50 text-slate-900 dark:text-white font-medium">
                                {remainingBalance.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                            </div>
                        </FormField>
                    </FormSection>

                    <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-700 flex flex-wrap justify-between items-center gap-3">
                        <div>
                             {!isNewNote && (
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={isSaving}
                                    className="flex items-center px-4 py-2 text-sm font-medium text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 rounded-md shadow-sm disabled:opacity-50 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                                >
                                    <TrashIcon className="h-5 w-5 mr-2" />
                                    Eliminar Nota
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap justify-end items-center gap-3">
                            <button type="button" onClick={!isNewNote && isEditing ? handleCancelEdit : onClose} className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">
                                <XCircleIcon className="h-5 w-5 mr-2"/> {!isNewNote && isEditing ? 'Cancelar Edición' : 'Volver'}
                            </button>
                            <button type="button" onClick={handlePrint} disabled={isNewNote || isSaving} className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 disabled:opacity-50 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">
                                <PrinterIcon className="h-5 w-5 mr-2"/> Imprimir Nota
                            </button>
                            
                            {!isNewNote && !isEditing && (
                                <button type="button" onClick={() => setIsEditing(true)} className="flex items-center justify-center w-40 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700">
                                    <PencilIcon className="h-5 w-5 mr-2"/>
                                    Editar Nota
                                </button>
                            )}
                            
                            {isEditing && (
                                <button type="submit" disabled={isSaving} className="flex items-center justify-center w-48 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed">
                                    {isSaving ? <Spinner /> : <CheckCircleIcon className="h-5 w-5 mr-2"/>}
                                    {isSaving ? 'Guardando...' : (isNewNote ? 'Crear Nota' : 'Guardar Cambios')}
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </Card>
        </div>
    );
};