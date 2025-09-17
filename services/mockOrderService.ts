import { ServiceOrder, OrderStatus, UserRole } from '../types';

const ORDERS_KEY = 'workshop_manager_orders';

// Helper function to get orders from localStorage
const getStoredOrders = (): ServiceOrder[] => {
    try {
        const storedData = localStorage.getItem(ORDERS_KEY);
        if (storedData) {
            // A quick check to ensure data is an array before parsing
            if (storedData.startsWith('[')) {
                return JSON.parse(storedData);
            }
        }
    } catch (error) {
        console.error("Error reading orders from localStorage", error);
    }
    return []; // Return empty array if nothing stored or on error
};

// Helper function to save orders to localStorage
const saveStoredOrders = (orders: ServiceOrder[]): void => {
    try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch (error) {
        console.error("Error saving orders to localStorage", error);
    }
};


export const getOrders = (): Promise<ServiceOrder[]> => {
    const orders = getStoredOrders();
    return Promise.resolve(orders);
};

export const getOrderById = (id: string): Promise<ServiceOrder | undefined> => {
    const orders = getStoredOrders();
    const order = orders.find(o => o.id === id);
    return Promise.resolve(order);
};

export const createOrder = (orderData: Omit<ServiceOrder, 'id' | 'history' | 'entryDate'>, user: UserRole): Promise<ServiceOrder> => {
    const currentOrders = getStoredOrders();
    const existingIds = currentOrders
        .map(o => o.id?.split('-')[1])
        .map(idNum => parseInt(idNum || '0', 10))
        .filter(idNum => !isNaN(idNum));
    const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
    const newIdNumber = maxId + 1;
    
    const newOrder: ServiceOrder = {
        ...orderData,
        id: `ORD-${String(newIdNumber).padStart(3, '0')}`,
        entryDate: new Date().toISOString(),
        history: [{
            date: new Date().toISOString(),
            change: 'Orden creada.',
            user: user
        }]
    };
    const updatedOrders = [newOrder, ...currentOrders];
    saveStoredOrders(updatedOrders);
    return Promise.resolve(newOrder);
};

export const updateOrder = (id: string, updates: Partial<ServiceOrder>, user: UserRole): Promise<ServiceOrder | undefined> => {
    let allOrders = getStoredOrders();
    let orderToUpdate = allOrders.find(o => o.id === id);

    if (orderToUpdate) {
        const oldStatus = orderToUpdate.status;
        const oldDiagnosis = orderToUpdate.technicalDiagnosis;

        const updatedOrder = { ...orderToUpdate, ...updates };

        let changeDescription = 'Orden actualizada.';
        if (updates.status && updates.status !== oldStatus) {
            changeDescription = `Estado cambiado de "${oldStatus}" a "${updates.status}".`;
        } else if (updates.technicalDiagnosis && updates.technicalDiagnosis !== oldDiagnosis) {
             changeDescription = 'Diagnóstico técnico actualizado.';
        }
        
        // Make sure history is an array before pushing to it
        if (!Array.isArray(updatedOrder.history)) {
            updatedOrder.history = [];
        }

        updatedOrder.history.push({
            date: new Date().toISOString(),
            change: changeDescription,
            user: user
        });

        const updatedOrdersList = allOrders.map(o => o.id === id ? updatedOrder : o);
        saveStoredOrders(updatedOrdersList);
        return Promise.resolve(updatedOrder);
    }
    return Promise.resolve(undefined);
};

export const deleteOrder = (id: string): Promise<void> => {
    const allOrders = getStoredOrders();
    const updatedOrdersList = allOrders.filter(o => o.id !== id);
    saveStoredOrders(updatedOrdersList);
    return Promise.resolve();
};

export const setAllOrders = (orders: ServiceOrder[]): Promise<void> => {
    saveStoredOrders(orders);
    return Promise.resolve();
};