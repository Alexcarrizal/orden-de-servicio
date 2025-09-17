import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { UserRole, ServiceOrder, WorkshopSettings, Client, ServiceOrderWithClient, OrderStatus, Repair, AdvanceNote, AdvanceNoteWithClient } from './types';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { OrderList } from './components/OrderList';
import { OrderDetail } from './components/OrderDetail';
import { getOrders, createOrder, updateOrder, deleteOrder, setAllOrders } from './services/mockOrderService';
import { getClients, createClient, updateClient, setAllClients } from './services/clientService';
import { getWorkshopSettings, saveWorkshopSettings as saveSettings, checkPin, savePin } from './services/settingsService';
import { getRepairs, createRepair, updateRepair, deleteRepair, setAllRepairs } from './services/repairService';
import { getAdvanceNotes, createAdvanceNote, setAllAdvanceNotes, updateAdvanceNote, deleteAdvanceNote } from './services/advanceNoteService';
import { Settings } from './components/Settings';
import { Spinner } from './components/common/Spinner';
import { APP_TITLE, FREQUENT_CLIENT_VISITS } from './constants';
import { ClipboardDocumentListIcon, HomeIcon, Cog6ToothIcon, ComputerDesktopIcon, UsersIcon, TagIcon, ArrowRightOnRectangleIcon, CurrencyDollarIcon } from './components/common/Icons';
import { PinScreen } from './components/auth/PinScreen';
import { LogoutBackupScreen } from './components/auth/LogoutBackupScreen';
import { ClientList } from './components/clients/ClientList';
import { RepairList } from './components/repairs/RepairList';
import { AdvanceNoteList } from './components/advances/AdvanceNoteList';
import { AdvanceNoteDetail } from './components/advances/AdvanceNoteDetail';
import { exportDataToExcel, importDataFromExcel } from './services/backupService';

type View = 'dashboard' | 'order-list' | 'order-detail' | 'settings' | 'clients' | 'repairs' | 'advances' | 'advance-detail';
type Theme = 'light' | 'dark';

type AppContextType = {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  workshopSettings: WorkshopSettings | null;
  saveWorkshopSettings: ((settings: WorkshopSettings) => void) | null;
  theme: Theme;
  toggleTheme: () => void;
  checkPin: (pin: string) => boolean;
  savePin: (pin: string) => void;
  clients: Client[];
  repairs: Repair[];
  handleSaveRepair: (repairData: Omit<Repair, 'id'> | Repair) => void;
  handleDeleteRepair: (id: string) => void;
  handleExport: () => Promise<void>;
  handleImport: (file: File) => Promise<void>;
};

export const AppStateContext = React.createContext<AppContextType | null>(null);

const App: React.FC = () => {
    const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.Technician);
    const [currentView, setCurrentView] = useState<View>('dashboard');
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [selectedAdvanceNoteId, setSelectedAdvanceNoteId] = useState<string | null>(null);
    const [orders, setOrders] = useState<ServiceOrder[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [repairs, setRepairs] = useState<Repair[]>([]);
    const [advanceNotes, setAdvanceNotes] = useState<AdvanceNote[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [workshopSettings, setWorkshopSettings] = useState<WorkshopSettings | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem('workshop_manager_authenticated') === 'true');
    const [isLogoutBackupVisible, setIsLogoutBackupVisible] = useState(false);
    const [orderListFilter, setOrderListFilter] = useState<string>('Todos');

    const [theme, setTheme] = useState<Theme>(() => {
        if (typeof window !== 'undefined' && localStorage.getItem('theme')) {
            return localStorage.getItem('theme') as Theme;
        }
        if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        const settings = getWorkshopSettings();
        setWorkshopSettings(settings);
        const [fetchedOrders, fetchedClients, fetchedRepairs, fetchedAdvanceNotes] = await Promise.all([getOrders(), getClients(), getRepairs(), getAdvanceNotes()]);
        setOrders(fetchedOrders);
        setClients(fetchedClients);
        setRepairs(fetchedRepairs);
        setAdvanceNotes(fetchedAdvanceNotes);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const handleNewOrder = () => {
        setSelectedOrderId(null);
        setCurrentView('order-detail');
    };

    const handleSelectOrder = (id: string) => {
        setSelectedOrderId(id);
        setCurrentView('order-detail');
    };

    const handleCloseDetail = () => {
        setSelectedOrderId(null);
        setCurrentView('order-list');
    };
    
    const handleSaveWorkshopSettings = (settings: WorkshopSettings) => {
        saveSettings(settings);
        setWorkshopSettings(settings);
    };

    const handleSaveOrder = async (orderData: ServiceOrderWithClient, user: UserRole) => {
        setIsSaving(true);
        const { client, ...orderCore } = orderData;
    
        if (!orderCore.id) { // New Order
            let currentClient: Client;
    
            if (client.id) { // A client was selected from the list
                const clientFromState = clients.find(c => c.id === client.id);
                if (clientFromState) {
                    // Update client if details have changed in the form
                    if (clientFromState.name !== client.name || clientFromState.phone !== client.phone || clientFromState.email !== client.email) {
                       currentClient = await updateClient({ ...clientFromState, name: client.name, phone: client.phone, email: client.email });
                    } else {
                       currentClient = clientFromState;
                    }
                } else {
                    // Fallback if client ID is somehow invalid
                    currentClient = await createClient({ name: client.name, phone: client.phone, email: client.email });
                }
            } else { // Manually entered client, check by phone
                const trimmedPhone = client.phone.trim();
                let existingClient = trimmedPhone ? clients.find(c => c.phone === trimmedPhone) : undefined;
                if (existingClient) {
                    currentClient = existingClient;
                } else {
                    currentClient = await createClient({ name: client.name, phone: client.phone, email: client.email });
                }
            }
            
            const newOrderData: Omit<ServiceOrder, 'id' | 'entryDate' | 'history'> = { ...orderCore, clientId: currentClient.id };
    
            const newOrder = await createOrder(newOrderData, user);
    
            // Award a visit point if new order is directly 'Repaired' or 'Delivered'
            if ([OrderStatus.Repaired, OrderStatus.Delivered].includes(newOrder.status) && !newOrder.visitPointAwarded) {
                // We re-fetch the client to ensure we have the very latest data before incrementing
                const clientToUpdate = (await getClients()).find(c => c.id === newOrder.clientId);
                if (clientToUpdate) {
                    await updateClient({ ...clientToUpdate, visitCount: clientToUpdate.visitCount + 1 });
                }
                await updateOrder(newOrder.id, { visitPointAwarded: true }, user);
            }
    
        } else { // Update existing order
             // Also update client info if changed from the order detail view
            const clientToUpdate = clients.find(c => c.id === orderData.clientId);
            if (clientToUpdate && (clientToUpdate.name !== client.name || clientToUpdate.phone !== client.phone || clientToUpdate.email !== client.email)) {
                await updateClient({...clientToUpdate, name: client.name, phone: client.phone, email: client.email});
            }

            const originalOrder = orders.find(o => o.id === orderCore.id);
            
            // Award a point if status changes to Repaired/Delivered and it hasn't been awarded before.
            if (([OrderStatus.Repaired, OrderStatus.Delivered].includes(orderCore.status)) && !originalOrder?.visitPointAwarded) {
                const clientForPoint = clients.find(c => c.id === orderCore.clientId);
                if (clientForPoint) {
                    await updateClient({ ...clientForPoint, visitCount: clientForPoint.visitCount + 1 });
                }
                // Set the flag to prevent future points for this same order.
                orderCore.visitPointAwarded = true;
            }

            await updateOrder(orderCore.id, orderCore, user);
        }
    
        await fetchData();
        setIsSaving(false);
        setCurrentView('order-list');
    };
    
    const handleDeleteOrder = async (id: string) => {
        await deleteOrder(id);
        await fetchData();
        setCurrentView('order-list');
    };

    const handleSaveAdvanceNote = async (noteData: AdvanceNoteWithClient, user: UserRole) => {
        setIsSaving(true);
        const { client, ...noteCore } = noteData;
    
        if (!noteCore.id) { // New Note
            let currentClient: Client;
            if (client.id) { // Client selected from list
                currentClient = clients.find(c => c.id === client.id)!;
            } else { // Manually entered client
                const trimmedPhone = client.phone.trim();
                let existingClient = trimmedPhone ? clients.find(c => c.phone === trimmedPhone) : undefined;
                if (existingClient) {
                    currentClient = existingClient;
                } else {
                    currentClient = await createClient({ name: client.name, phone: client.phone, email: client.email });
                }
            }
            
            const newNoteData: Omit<AdvanceNote, 'id' | 'date' | 'history'> = { ...noteCore, clientId: currentClient.id };
            await createAdvanceNote(newNoteData, user);
        } else { // Update existing note
            await updateAdvanceNote(noteCore.id, noteCore, user);
        }
    
        await fetchData();
        setIsSaving(false);
        setCurrentView('advances');
    };

    const handleDeleteAdvanceNote = async (id: string) => {
        await deleteAdvanceNote(id);
        await fetchData();
        if (selectedAdvanceNoteId === id) {
            setSelectedAdvanceNoteId(null);
            setCurrentView('advances');
        }
    };

    const handleSaveRepair = async (repairData: Omit<Repair, 'id'> | Repair) => {
        if ('id' in repairData) {
            await updateRepair(repairData);
        } else {
            await createRepair(repairData);
        }
        await fetchData();
    };

    const handleDeleteRepair = async (id: string) => {
        await deleteRepair(id);
        await fetchData();
    };
    
    const handleAuthenticated = () => {
        sessionStorage.setItem('workshop_manager_authenticated', 'true');
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        setIsLogoutBackupVisible(true);
    };

    const handleFinalLogout = () => {
        sessionStorage.removeItem('workshop_manager_authenticated');
        setIsAuthenticated(false);
        setIsLogoutBackupVisible(false);
    };

    const handleCancelLogout = () => {
        setIsLogoutBackupVisible(false);
    };

    const handleSavePin = (newPin: string) => {
        savePin(newPin);
    };

    const navigateToOrderListWithFilter = (filter: string) => {
        setOrderListFilter(filter);
        setCurrentView('order-list');
    };

    const handleViewChange = (view: View) => {
        if (view === 'order-list') {
            setOrderListFilter('Todos'); // Reset filter when navigating via menu
        }
        setCurrentView(view);
    };
    
    const handleNewAdvanceNote = () => {
        setSelectedAdvanceNoteId(null);
        setCurrentView('advance-detail');
    };

    const handleSelectAdvanceNote = (id: string) => {
        setSelectedAdvanceNoteId(id);
        setCurrentView('advance-detail');
    };

    const handleCloseAdvanceDetail = () => {
        setSelectedAdvanceNoteId(null);
        setCurrentView('advances');
    };

    const handleExport = async () => {
        if (!workshopSettings) {
            throw new Error("No hay configuraciones que exportar.");
        }
        return exportDataToExcel({
            orders: orders,
            clients: clients,
            settings: workshopSettings,
            repairs: repairs,
            advanceNotes: advanceNotes,
        });
    };

    const handleImport = async (file: File) => {
        const confirmed = window.confirm(
            "¿Estás seguro de que quieres restaurar los datos desde este archivo?\n\n¡ADVERTENCIA! Todos los datos actuales (órdenes, clientes, configuración) serán eliminados y reemplazados por los del archivo de respaldo."
        );

        if (!confirmed) {
            throw new Error("Restauración cancelada por el usuario.");
        }
        
        try {
            const data = await importDataFromExcel(file);
            
            await Promise.all([
                setAllOrders(data.orders),
                setAllClients(data.clients),
                setAllRepairs(data.repairs || []),
                setAllAdvanceNotes(data.advanceNotes || [])
            ]);
            saveSettings(data.settings);
            await fetchData();
            setCurrentView('dashboard');

        } catch (error) {
            console.error("Fallo la importación:", error);
            throw error;
        }
    };

    const processedOrders = useMemo((): ServiceOrderWithClient[] => {
        if (!clients.length) return [];
        const clientMap = new Map(clients.map(c => [c.id, c]));
        return orders.map(order => ({
            ...order,
            client: clientMap.get(order.clientId) || { id: '', name: 'Cliente Desconocido', phone: '', email: '', visitCount: 0 }
        }));
    }, [orders, clients]);

    const processedAdvanceNotes = useMemo((): AdvanceNoteWithClient[] => {
        if (!clients.length) return [];
        const clientMap = new Map(clients.map(c => [c.id, c]));
        return advanceNotes.map(note => ({
            ...note,
            client: clientMap.get(note.clientId) || { id: '', name: 'Cliente Desconocido', phone: '', email: '', visitCount: 0 }
        }));
    }, [advanceNotes, clients]);


    const renderView = () => {
        if (isLoading || !workshopSettings) {
            return <div className="flex justify-center items-center h-screen"><Spinner /></div>;
        }

        const selectedOrder = selectedOrderId ? processedOrders.find(o => o.id === selectedOrderId) : null;
        const selectedAdvanceNote = selectedAdvanceNoteId ? processedAdvanceNotes.find(n => n.id === selectedAdvanceNoteId) : null;
        
        switch (currentView) {
            case 'dashboard':
                return <Dashboard orders={processedOrders} onViewOrder={handleSelectOrder} onFilterOrders={navigateToOrderListWithFilter} />;
            case 'order-list':
                return <OrderList 
                    orders={processedOrders} 
                    onSelectOrder={handleSelectOrder} 
                    onNewOrder={handleNewOrder} 
                    initialFilter={orderListFilter}
                    onFilterChange={setOrderListFilter}
                />;
            case 'order-detail':
                return <OrderDetail 
                    key={selectedOrderId || 'new-order'}
                    order={selectedOrderId ? selectedOrder! : null}
                    onClose={handleCloseDetail} 
                    onSave={handleSaveOrder}
                    onDelete={handleDeleteOrder}
                    currentRole={currentRole}
                    isSaving={isSaving}
                />;
            case 'settings':
                return <Settings />;
            case 'clients':
                return <ClientList clients={clients} orders={processedOrders} onSelectOrder={handleSelectOrder} />;
            case 'repairs':
                return <RepairList />;
            case 'advances':
                return <AdvanceNoteList 
                    notes={processedAdvanceNotes} 
                    onNewNote={handleNewAdvanceNote} 
                    onSelectNote={handleSelectAdvanceNote} 
                />;
            case 'advance-detail':
                return <AdvanceNoteDetail
                    key={selectedAdvanceNoteId || 'new-note'}
                    note={selectedAdvanceNoteId ? selectedAdvanceNote! : null}
                    onClose={handleCloseAdvanceDetail}
                    onSave={handleSaveAdvanceNote}
                    onDelete={handleDeleteAdvanceNote}
                    currentRole={currentRole}
                    isSaving={isSaving}
                />;
            default:
                return <Dashboard orders={processedOrders} onViewOrder={handleSelectOrder} onFilterOrders={navigateToOrderListWithFilter} />;
        }
    };
    
    const NavItem: React.FC<{ view: View; label: string; icon: React.ReactNode }> = ({ view, label, icon }) => (
      <li>
          <button
              onClick={() => handleViewChange(view)}
              className={`w-full flex items-center p-2 rounded-lg group ${currentView === view || (view === 'advances' && currentView === 'advance-detail') || (view === 'order-list' && currentView === 'order-detail') ? 'bg-blue-600 text-white' : 'text-slate-900 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-700'}`}
          >
              {icon}
              <span className="ms-3">{label}</span>
          </button>
      </li>
    );

    if (!isAuthenticated) {
        return <PinScreen onAuthenticated={handleAuthenticated} />;
    }

    return (
        <AppStateContext.Provider value={{ currentRole, setCurrentRole, workshopSettings, saveWorkshopSettings: handleSaveWorkshopSettings, theme, toggleTheme, checkPin, savePin: handleSavePin, clients, repairs, handleSaveRepair, handleDeleteRepair, handleExport, handleImport }}>
            {isLogoutBackupVisible && (
                 <LogoutBackupScreen
                    onBackupAndLogout={handleFinalLogout}
                    onLogout={handleFinalLogout}
                    onCancel={handleCancelLogout}
                />
            )}
            <div className={`flex h-screen bg-slate-100 dark:bg-slate-900 ${isLogoutBackupVisible ? 'filter blur-sm pointer-events-none' : ''}`}>
                <aside className="w-64 bg-white dark:bg-slate-800 shadow-lg flex-shrink-0 dark:border-r dark:border-slate-700 flex flex-col">
                    <div className="flex-grow">
                        <div className="h-[65px] p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-center">
                          <ComputerDesktopIcon className="h-8 w-8 text-blue-600 dark:text-blue-400"/>
                        </div>
                        <nav className="p-4">
                            <ul className="space-y-2 font-medium">
                                <NavItem view="dashboard" label="Dashboard" icon={<HomeIcon className={`w-5 h-5 transition duration-75 ${currentView === 'dashboard' ? 'text-white' : 'text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white'}`} />} />
                                <NavItem view="order-list" label="Órdenes de Servicio" icon={<ClipboardDocumentListIcon className={`w-5 h-5 transition duration-75 ${currentView === 'order-list' || currentView === 'order-detail' ? 'text-white' : 'text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white'}`} />} />
                                <NavItem view="advances" label="Anticipos" icon={<CurrencyDollarIcon className={`w-5 h-5 transition duration-75 ${currentView === 'advances' || currentView === 'advance-detail' ? 'text-white' : 'text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white'}`} />} />
                                <NavItem view="clients" label="Clientes" icon={<UsersIcon className={`w-5 h-5 transition duration-75 ${currentView === 'clients' ? 'text-white' : 'text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white'}`} />} />
                                <NavItem view="repairs" label="Catálogo" icon={<TagIcon className={`w-5 h-5 transition duration-75 ${currentView === 'repairs' ? 'text-white' : 'text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white'}`} />} />
                                <NavItem view="settings" label="Configuración" icon={<Cog6ToothIcon className={`w-5 h-5 transition duration-75 ${currentView === 'settings' ? 'text-white' : 'text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white'}`} />} />
                            </ul>
                        </nav>
                    </div>
                    <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center p-2 rounded-lg group text-slate-900 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-700"
                        >
                            <ArrowRightOnRectangleIcon className="w-5 h-5 transition duration-75 text-slate-500 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white" />
                            <span className="ms-3 font-medium">Cerrar Sesión</span>
                        </button>
                    </div>
                </aside>
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Header currentRole={currentRole} setCurrentRole={setCurrentRole} workshopName={workshopSettings?.name || APP_TITLE} />
                    <main className="flex-1 overflow-y-auto">
                        {renderView()}
                    </main>
                </div>
            </div>
        </AppStateContext.Provider>
    );
};

export default App;