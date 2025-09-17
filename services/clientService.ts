import { Client } from '../types';

const CLIENTS_KEY = 'workshop_manager_clients';

// Helper function to get clients from localStorage
const getStoredClients = (): Client[] => {
    try {
        const storedData = localStorage.getItem(CLIENTS_KEY);
        if (storedData) {
            if (storedData.startsWith('[')) {
                return JSON.parse(storedData);
            }
        }
    } catch (error) {
        console.error("Error reading clients from localStorage", error);
    }
    return [];
};

// Helper function to save clients to localStorage
const saveStoredClients = (clients: Client[]): void => {
    try {
        localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
    } catch (error) {
        console.error("Error saving clients to localStorage", error);
    }
};

export const getClients = (): Promise<Client[]> => {
    const clients = getStoredClients();
    return Promise.resolve(clients);
};

export const updateClient = (updatedClient: Client): Promise<Client> => {
    let currentClients = getStoredClients();
    const updatedClientsList = currentClients.map(c => c.id === updatedClient.id ? updatedClient : c);
    saveStoredClients(updatedClientsList);
    return Promise.resolve(updatedClient);
};

export const createClient = (clientData: Omit<Client, 'id' | 'visitCount'>): Promise<Client> => {
    const currentClients = getStoredClients();
    const existingIds = currentClients
        .map(c => c.id?.split('-')[1])
        .map(idNum => parseInt(idNum || '0', 10))
        .filter(idNum => !isNaN(idNum));
    const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
    const newIdNumber = maxId + 1;

    const newClient: Client = {
        ...clientData,
        id: `CLI-${String(newIdNumber).padStart(3, '0')}`,
        visitCount: 1, // First visit
    };
    const updatedClients = [...currentClients, newClient];
    saveStoredClients(updatedClients);
    return Promise.resolve(newClient);
};

export const setAllClients = (clients: Client[]): Promise<void> => {
    saveStoredClients(clients);
    return Promise.resolve();
};