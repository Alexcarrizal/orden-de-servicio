import { Repair } from '../types';

const REPAIRS_KEY = 'workshop_manager_repairs';

const getStoredRepairs = (): Repair[] => {
    try {
        const storedData = localStorage.getItem(REPAIRS_KEY);
        if (storedData && storedData.startsWith('[')) {
            return JSON.parse(storedData);
        }
    } catch (error) {
        console.error("Error reading repairs from localStorage", error);
    }
    return [];
};

const saveStoredRepairs = (repairs: Repair[]): void => {
    try {
        localStorage.setItem(REPAIRS_KEY, JSON.stringify(repairs));
    } catch (error) {
        console.error("Error saving repairs to localStorage", error);
    }
};

export const getRepairs = (): Promise<Repair[]> => {
    return Promise.resolve(getStoredRepairs());
};

export const createRepair = (repairData: Omit<Repair, 'id'>): Promise<Repair> => {
    const currentRepairs = getStoredRepairs();
    const existingIds = currentRepairs
        .map(r => r.id?.split('-')[1])
        .map(idNum => parseInt(idNum || '0', 10))
        .filter(idNum => !isNaN(idNum));
    const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
    const newIdNumber = maxId + 1;

    const newRepair: Repair = {
        ...repairData,
        id: `REP-${String(newIdNumber).padStart(3, '0')}`,
    };
    const updatedRepairs = [newRepair, ...currentRepairs];
    saveStoredRepairs(updatedRepairs);
    return Promise.resolve(newRepair);
};

export const updateRepair = (updatedRepair: Repair): Promise<Repair> => {
    const currentRepairs = getStoredRepairs();
    const updatedList = currentRepairs.map(r => r.id === updatedRepair.id ? updatedRepair : r);
    saveStoredRepairs(updatedList);
    return Promise.resolve(updatedRepair);
};

export const deleteRepair = (id: string): Promise<void> => {
    const currentRepairs = getStoredRepairs();
    const updatedList = currentRepairs.filter(r => r.id !== id);
    saveStoredRepairs(updatedList);
    return Promise.resolve();
};

export const setAllRepairs = (repairs: Repair[]): Promise<void> => {
    saveStoredRepairs(repairs);
    return Promise.resolve();
};