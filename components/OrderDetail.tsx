import React, { useState, useEffect, useContext, useMemo, useRef } from 'react';
import { ServiceOrderWithClient, UserRole, OrderStatus, Client, Device, Repair } from '../types';
import { Card } from './common/Card';
import { DEVICE_TYPES, ORDER_STATUSES, STATUS_COLORS, FREQUENT_CLIENT_VISITS } from '../constants';
import { generateOrderPdf, generateDeliveryNotePdf } from '../services/pdfService';
import { Spinner } from './common/Spinner';
import { ArrowLeftIcon, CheckCircleIcon, XCircleIcon, PrinterIcon, DocumentCheckIcon, WhatsAppIcon, StarIcon, TagIcon, TrashIcon } from './common/Icons';
import { AppStateContext } from '../App';
import { AddRepairToOrderModal } from './repairs/AddRepairToOrderModal';

interface OrderDetailProps {
  order: ServiceOrderWithClient | null;
  onClose: () => void;
  onSave: (order: ServiceOrderWithClient, user: UserRole) => void;
  onDelete: (id: string) => void;
  currentRole: UserRole;
  isSaving: boolean;
}

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className="block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white dark:bg-slate-900 dark:ring-slate-600 dark:text-white dark:placeholder-slate-400 disabled:bg-slate-100 disabled:dark:bg-slate-700 disabled:cursor-not-allowed" />
);

const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
    <select {...props} className="block w-full rounded-md border-0 py-1.5 px-2 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 bg-white dark:bg-slate-900 dark:ring-slate-600 dark:text-white disabled:bg-slate-100 disabled:dark:bg-slate-700 disabled:cursor-not-allowed" />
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

export const OrderDetail: React.FC<OrderDetailProps> = ({ order, onClose, onSave, onDelete, currentRole, isSaving }) => {
    const context = useContext(AppStateContext);
    const isNewOrder = order === null;

    const [client, setClient] = useState<Omit<Client, 'id' | 'visitCount'>>({ name: '', phone: '', email: '' });
    const [device, setDevice] = useState<Device>({ type: '', brand: '', model: '', serialNumber: '', pin: '' });
    const [reportedProblem, setReportedProblem] = useState('');
    const [technicalDiagnosis, setTechnicalDiagnosis] = useState('');
    const [status, setStatus] = useState<OrderStatus>(OrderStatus.Pending);
    const [estimatedCost, setEstimatedCost] = useState(0);
    const [finalCost, setFinalCost] = useState(0);
    const [advancePayment, setAdvancePayment] = useState(0);
    const [observations, setObservations] = useState('');
    const [assignedTechnician, setAssignedTechnician] = useState('');
    const [isDiscountEligible, setIsDiscountEligible] = useState(false);
    const [discountApplied, setDiscountApplied] = useState(false);
    const [warranty, setWarranty] = useState('');
    const [nonRepairReason, setNonRepairReason] = useState('');
    const [isRepairModalOpen, setIsRepairModalOpen] = useState(false);
    
    // State for client search
    const [clientSearch, setClientSearch] = useState('');
    const [showClientList, setShowClientList] = useState(false);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const clientSearchRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        if (order) {
            setClient(order.client);
            setDevice(order.device);
            setReportedProblem(order.reportedProblem);
            setTechnicalDiagnosis(order.technicalDiagnosis);
            setStatus(order.status);
            setEstimatedCost(order.estimatedCost);
            setFinalCost(order.finalCost);
            setAdvancePayment(order.advancePayment || 0);
            setObservations(order.observations);
            setAssignedTechnician(order.assignedTechnician);
            setDiscountApplied(order.discountApplied || false);
            setIsDiscountEligible(order.discountApplied || false);
            setWarranty(order.warranty || '');
            setNonRepairReason(order.nonRepairReason || '');
        } else {
            // Reset form for a new order
            setClient({ name: '', phone: '', email: '' });
            setDevice({ type: '', brand: '', model: '', serialNumber: '', pin: '' });
            setReportedProblem('');
            setTechnicalDiagnosis('');
            setStatus(OrderStatus.Pending);
            setEstimatedCost(0);
            setFinalCost(0);
            setAdvancePayment(0);
            setObservations('');
            setAssignedTechnician('');
            setDiscountApplied(false);
            setIsDiscountEligible(false);
            setWarranty('');
            setNonRepairReason('');
            setSelectedClient(null);
        }
    }, [order]);

    useEffect(() => {
        if (isNewOrder) {
            // If a client was selected, their discount status is definitive.
            if (selectedClient) {
                 setIsDiscountEligible(selectedClient.visitCount >= FREQUENT_CLIENT_VISITS);
                 return;
            }
            // If typed manually, find client by phone
            if (client.phone && context?.clients) {
                const existingClient = context.clients.find(c => c.phone.trim() === client.phone.trim());
                setIsDiscountEligible(!!existingClient && existingClient.visitCount >= FREQUENT_CLIENT_VISITS);
            } else {
                setIsDiscountEligible(false);
            }
        }
    }, [client.phone, isNewOrder, context?.clients, selectedClient]);
    
    // Close client search dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (clientSearchRef.current && !clientSearchRef.current.contains(event.target as Node)) {
                setShowClientList(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [clientSearchRef]);

    const filteredClients = useMemo(() => {
        if (!clientSearch || !context?.clients) return [];
        const searchLower = clientSearch.toLowerCase();
        return context.clients.filter(c =>
            c.name.toLowerCase().includes(searchLower) ||
            c.phone.includes(searchLower)
        ).slice(0, 5); // Limit to 5 results for performance
    }, [clientSearch, context?.clients]);

    const handleClientNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newName = capitalizeFirstLetter(e.target.value);
        setClient(c => ({...c, name: newName}));
        setClientSearch(newName);
        setSelectedClient(null); // Deselect if user types again
        setDiscountApplied(false);
        if (!showClientList) {
            setShowClientList(true);
        }
    };

    const handleSelectClient = (selected: Client) => {
        setClient({ name: selected.name, phone: selected.phone, email: selected.email });
        setSelectedClient(selected);
        setClientSearch('');
        setShowClientList(false);
    };

    const handleAddRepairsFromCatalog = (selectedRepairs: Repair[]) => {
        if (selectedRepairs.length === 0) {
            setIsRepairModalOpen(false);
            return;
        }

        const diagnosisAdditions = selectedRepairs.map(r => `* ${r.name}: ${r.description}`).join('\n');
        const costAddition = selectedRepairs.reduce((total, r) => total + r.price, 0);

        setTechnicalDiagnosis(prev => (prev ? prev + '\n' : '') + diagnosisAdditions);
        setEstimatedCost(prev => prev + costAddition);
        setFinalCost(prev => prev + costAddition);

        setIsRepairModalOpen(false);
    };

    const handleSave = () => {
        const finalNonRepairReason = status === OrderStatus.NotRepaired ? nonRepairReason : '';
        const effectiveFinalCost = finalCost > 0 ? finalCost : estimatedCost;
        const discountIsActive = isDiscountEligible || discountApplied;

        const orderData: ServiceOrderWithClient = {
            id: order?.id || '',
            entryDate: order?.entryDate || new Date().toISOString(),
            history: order?.history || [],
            clientId: order?.clientId || (isNewOrder && selectedClient ? selectedClient.id : ''),
            client: {
                id: order?.client.id || (isNewOrder && selectedClient ? selectedClient.id : ''),
                visitCount: order?.client.visitCount || (isNewOrder && selectedClient ? selectedClient.visitCount : 0),
                ...client
            },
            device,
            reportedProblem,
            technicalDiagnosis,
            status,
            estimatedCost,
            finalCost: discountIsActive ? effectiveFinalCost * 0.9 : effectiveFinalCost,
            advancePayment,
            observations,
            assignedTechnician,
            discountApplied: discountIsActive,
            warranty,
            nonRepairReason: finalNonRepairReason,
        };
        onSave(orderData, currentRole);
    };
    
    const handlePrint = () => {
        if (order && context?.workshopSettings) {
            generateOrderPdf(order, context.workshopSettings);
        }
    };
    
    const handlePrintDeliveryNote = () => {
         if (order && context?.workshopSettings) {
            const orderWithBalance = {
                ...order,
                advancePayment: advancePayment
            };
            generateDeliveryNotePdf(orderWithBalance, context.workshopSettings);
        }
    };

    const handleWhatsAppNotification = () => {
        if (!order || !context?.workshopSettings) return;
        const cleanPhone = client.phone.replace(/\D/g, '');
        if (!cleanPhone) return;
        
        const costToNotify = finalCost > 0 ? finalCost : estimatedCost;
        const balanceToNotify = costToNotify - (advancePayment || 0);
        
        const message = `Hola ${client.name}, le informamos que su equipo (Orden: ${order.id}) está reparado y listo para ser recogido. El total a pagar es de ${balanceToNotify.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}. Atentamente, ${context.workshopSettings.name}.`;
        const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    };
    
    const handleDelete = () => {
        if (order && window.confirm(`¿Estás seguro de que quieres eliminar la orden ${order.id}? Esta acción no se puede deshacer y es permanente.`)) {
            onDelete(order.id);
        }
    };

    const isReadOnly = (field: 'diagnosis' | 'costs' | 'status') => {
        if (currentRole === UserRole.Admin) return false;
        if (currentRole === UserRole.Receptionist) return true;
        if (currentRole === UserRole.Technician) {
            return field === 'status' && status === OrderStatus.Cancelled;
        }
        return true;
    };
    
    const canEditClientInfo = true;
    const canPrintDeliveryNote = !isNewOrder && ([OrderStatus.Repaired, OrderStatus.Delivered, OrderStatus.NotRepaired].includes(status));
    const canNotifyOnWhatsApp = !isNewOrder && status === OrderStatus.Repaired && client.phone.trim() !== '';
    
    const discountIsActive = isDiscountEligible || discountApplied;
    const relevantCostForBalance = finalCost > 0 ? finalCost : estimatedCost;
    const finalCostWithDiscount = discountIsActive ? relevantCostForBalance * 0.9 : relevantCostForBalance;
    const remainingBalance = finalCostWithDiscount - (advancePayment || 0);

    return (
        <div className="p-4 sm:p-6">
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <button onClick={onClose} className="flex items-center text-sm text-blue-600 hover:underline dark:text-blue-400 dark:hover:underline">
                        <ArrowLeftIcon className="h-4 w-4 mr-1" />
                        Volver a la lista
                    </button>
                    {!isNewOrder && order && <span className={`text-lg font-bold px-3 py-1 rounded ${STATUS_COLORS[status]}`}>{order.id}</span>}
                </div>
                
                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                    <FormSection title="Información del Cliente">
                        <FormField label="Nombre Completo">
                            {isNewOrder ? (
                                <div className="relative" ref={clientSearchRef}>
                                    <Input
                                        type="text"
                                        value={client.name}
                                        onChange={handleClientNameChange}
                                        onFocus={() => setShowClientList(true)}
                                        disabled={!canEditClientInfo}
                                        required
                                        autoComplete="off"
                                        placeholder="Escribe para buscar o añadir un nuevo cliente"
                                    />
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
                                <Input type="text" value={client.name} onChange={e => setClient(c => ({...c, name: capitalizeFirstLetter(e.target.value)}))} disabled={!canEditClientInfo} required />
                            )}
                        </FormField>
                        <FormField label="Teléfono">
                            <Input type="tel" value={client.phone} onChange={e => setClient(c => ({...c, phone: e.target.value}))} disabled={!canEditClientInfo} required/>
                        </FormField>
                        <FormField label="Correo Electrónico">
                            <Input type="email" value={client.email} onChange={e => setClient(c => ({...c, email: e.target.value}))} disabled={!canEditClientInfo} />
                        </FormField>
                        {!isNewOrder && order && (
                            <div className="sm:col-span-6 mt-2">
                                <div className="flex items-center gap-4 p-3 bg-blue-50 dark:bg-slate-700/50 rounded-lg">
                                <StarIcon className="h-8 w-8 text-yellow-400 flex-shrink-0" />
                                <div>
                                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                                        Cliente con {order.client.visitCount} visita{order.client.visitCount !== 1 ? 's' : ''} registrada{order.client.visitCount !== 1 ? 's' : ''}.
                                    </p>
                                    {order.client.visitCount >= FREQUENT_CLIENT_VISITS && (
                                        <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                                            ¡Este es un cliente frecuente!
                                        </p>
                                    )}
                                </div>
                                </div>
                            </div>
                        )}
                    </FormSection>

                    <FormSection title="Información del Equipo">
                        <FormField label="Tipo de Equipo" className="sm:col-span-2">
                            <Input 
                                list="device-types-list" 
                                value={device.type} 
                                onChange={e => setDevice(d => ({ ...d, type: capitalizeFirstLetter(e.target.value) }))} 
                                disabled={!canEditClientInfo} 
                                required 
                            />
                            <datalist id="device-types-list">
                                {DEVICE_TYPES.map(t => <option key={t} value={t} />)}
                            </datalist>
                        </FormField>
                        <FormField label="Marca" className="sm:col-span-2">
                            <Input type="text" value={device.brand} onChange={e => setDevice(d => ({ ...d, brand: capitalizeFirstLetter(e.target.value) }))} disabled={!canEditClientInfo} required />
                        </FormField>
                        <FormField label="Modelo" className="sm:col-span-2">
                            <Input type="text" value={device.model} onChange={e => setDevice(d => ({ ...d, model: capitalizeFirstLetter(e.target.value) }))} disabled={!canEditClientInfo} required />
                        </FormField>
                        <FormField label="Número de Serie" className="sm:col-span-3">
                            <Input type="text" value={device.serialNumber} onChange={e => setDevice(d => ({ ...d, serialNumber: e.target.value }))} disabled={!canEditClientInfo} />
                        </FormField>
                         <FormField label="PIN / Patrón (Opcional)" className="sm:col-span-3">
                            <Input type="text" value={device.pin || ''} onChange={e => setDevice(d => ({ ...d, pin: e.target.value }))} disabled={!canEditClientInfo} />
                        </FormField>
                    </FormSection>

                    <FormSection title="Diagnóstico y Estado">
                        <FormField label="Problema Reportado por el Cliente" className="sm:col-span-6">
                            <TextArea rows={3} value={reportedProblem} onChange={e => setReportedProblem(capitalizeFirstLetter(e.target.value))} disabled={!canEditClientInfo} required/>
                        </FormField>
                        
                        <div className="sm:col-span-6">
                            <div className="flex justify-between items-center mb-1">
                                <label htmlFor="technical-diagnosis-textarea" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Diagnóstico Técnico</label>
                                <button
                                    type="button"
                                    onClick={() => setIsRepairModalOpen(true)}
                                    className="flex items-center text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 disabled:opacity-50"
                                    disabled={isReadOnly('diagnosis')}
                                >
                                    <TagIcon className="h-4 w-4 mr-1" />
                                    Añadir del Catálogo
                                </button>
                            </div>
                            <TextArea 
                                id="technical-diagnosis-textarea"
                                rows={5} 
                                value={technicalDiagnosis} 
                                onChange={e => setTechnicalDiagnosis(capitalizeFirstLetter(e.target.value))} 
                                disabled={isReadOnly('diagnosis')} 
                            />
                        </div>

                         <FormField label="Técnico Asignado">
                           <Select value={assignedTechnician} onChange={e => setAssignedTechnician(e.target.value)} disabled={isReadOnly('diagnosis')} required>
                                <option value="">Sin asignar</option>
                                {context?.workshopSettings?.technicians?.map(t => <option key={t} value={t}>{t}</option>)}
                            </Select>
                        </FormField>
                         <FormField label="Estado de la Orden">
                           <Select value={status} onChange={e => setStatus(e.target.value as OrderStatus)} disabled={isReadOnly('status')} required>
                                {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                            </Select>
                        </FormField>
                        {status === OrderStatus.NotRepaired && (
                            <FormField label="Motivo de No Reparación" className="sm:col-span-6">
                                <TextArea 
                                    rows={3} 
                                    value={nonRepairReason} 
                                    onChange={e => setNonRepairReason(capitalizeFirstLetter(e.target.value))} 
                                    disabled={isReadOnly('diagnosis')}
                                    placeholder="Ej: El costo de la refacción es muy elevado y el cliente no lo aprobó, la pieza necesaria está descontinuada, etc."
                                    required 
                                />
                            </FormField>
                        )}
                    </FormSection>
                    
                     <FormSection title="Costos y Observaciones">
                        {(discountIsActive) && (
                            <div className="sm:col-span-6 bg-green-100 dark:bg-green-900/40 p-3 rounded-md text-center">
                                <p className="font-semibold text-green-800 dark:text-green-200">
                                    <StarIcon className="h-5 w-5 inline mr-1"/>
                                    {isNewOrder ? "¡Descuento del 10% por cliente frecuente aplicado!" : "Se aplicó un descuento del 10% en esta orden."}
                                </p>
                            </div>
                        )}
                        <FormField label="Costo Estimado ($)" className="sm:col-span-3">
                           <Input type="number" value={estimatedCost} onChange={e => setEstimatedCost(parseFloat(e.target.value) || 0)} disabled={isReadOnly('costs')} />
                        </FormField>
                        <FormField label="Costo Final ($)" className="sm:col-span-3">
                           <Input type="number" value={finalCost} onChange={e => setFinalCost(parseFloat(e.target.value) || 0)} disabled={isReadOnly('costs')} />
                        </FormField>
                         <FormField label="Anticipo Recibido ($)" className="sm:col-span-3">
                            <Input type="number" value={advancePayment} onChange={e => setAdvancePayment(parseFloat(e.target.value) || 0)} disabled={isReadOnly('costs')} />
                        </FormField>
                        <FormField label="Saldo Restante ($)" className="sm:col-span-3">
                            <div className="px-3 py-1.5 h-full flex items-center rounded-md bg-slate-100 dark:bg-slate-700/50 text-slate-900 dark:text-white font-medium">
                                {remainingBalance.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                            </div>
                        </FormField>
                        <FormField label="Observaciones Adicionales" className="sm:col-span-6">
                           <TextArea rows={3} value={observations} onChange={e => setObservations(capitalizeFirstLetter(e.target.value))} disabled={isReadOnly('diagnosis')}/>
                        </FormField>
                        <FormField label="Garantía Aplicada (si aplica)" className="sm:col-span-6">
                            <TextArea 
                                rows={2} 
                                value={warranty} 
                                onChange={e => setWarranty(capitalizeFirstLetter(e.target.value))} 
                                disabled={isReadOnly('diagnosis')}
                                placeholder="Ej: 30 días en la reparación. No cubre software o daños por mal uso."
                            />
                        </FormField>
                     </FormSection>

                    {!isNewOrder && order && order.history.length > 0 && (
                        <FormSection title="Historial de Cambios">
                            <div className="sm:col-span-6 max-h-48 overflow-y-auto pr-2">
                                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                                    {order.history
                                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                                        .map((item, index) => (
                                        <li key={index} className="py-3">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">{item.change}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">Usuario: {item.user}</p>
                                                </div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 flex-shrink-0 ml-4">{new Date(item.date).toLocaleString('es-MX')}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </FormSection>
                    )}

                    <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-700 flex flex-wrap justify-between items-center gap-3">
                        <div>
                            {!isNewOrder && currentRole === UserRole.Admin && (
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={isSaving}
                                    className="flex items-center px-4 py-2 text-sm font-medium text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 rounded-md shadow-sm disabled:opacity-50 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                                >
                                    <TrashIcon className="h-5 w-5 mr-2" />
                                    Eliminar Orden
                                </button>
                            )}
                        </div>
                        <div className="flex flex-wrap justify-end items-center gap-3">
                            <button type="button" onClick={onClose} className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">
                                <XCircleIcon className="h-5 w-5 mr-2"/>
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={handlePrint}
                                disabled={isNewOrder || isSaving}
                                className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600 dark:disabled:opacity-50"
                            >
                                <PrinterIcon className="h-5 w-5 mr-2"/>
                                Imprimir Orden
                            </button>
                             <button
                                type="button"
                                onClick={handlePrintDeliveryNote}
                                disabled={!canPrintDeliveryNote || isSaving}
                                className="flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600 dark:disabled:opacity-50"
                            >
                                <DocumentCheckIcon className="h-5 w-5 mr-2"/>
                                Nota de Entrega
                            </button>
                            <button
                                type="button"
                                onClick={handleWhatsAppNotification}
                                disabled={!canNotifyOnWhatsApp || isSaving}
                                className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <WhatsAppIcon className="h-5 w-5 mr-2"/>
                                Notificar WhatsApp
                            </button>
                            <button type="submit" disabled={isSaving} className="flex items-center justify-center w-40 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed">
                                {isSaving ? <Spinner /> : <CheckCircleIcon className="h-5 w-5 mr-2"/>}
                                {isSaving ? 'Guardando...' : (isNewOrder ? 'Crear Orden' : 'Guardar Cambios')}
                            </button>
                        </div>
                    </div>
                </form>
            </Card>

            {isRepairModalOpen && (
                <AddRepairToOrderModal
                    isOpen={isRepairModalOpen}
                    onClose={() => setIsRepairModalOpen(false)}
                    onAdd={handleAddRepairsFromCatalog}
                />
            )}
        </div>
    );
};