import { AdvanceNote, UserRole } from '../types';

const ADVANCE_NOTES_KEY = 'workshop_manager_advance_notes';

const getStoredNotes = (): AdvanceNote[] => {
    try {
        const storedData = localStorage.getItem(ADVANCE_NOTES_KEY);
        if (storedData && storedData.startsWith('[')) {
            return JSON.parse(storedData);
        }
    } catch (error) {
        console.error("Error reading advance notes from localStorage", error);
    }
    return [];
};

const saveStoredNotes = (notes: AdvanceNote[]): void => {
    try {
        localStorage.setItem(ADVANCE_NOTES_KEY, JSON.stringify(notes));
    } catch (error) {
        console.error("Error saving advance notes to localStorage", error);
    }
};

export const getAdvanceNotes = (): Promise<AdvanceNote[]> => {
    return Promise.resolve(getStoredNotes());
};

export const createAdvanceNote = (noteData: Omit<AdvanceNote, 'id' | 'history' | 'date'>, user: UserRole): Promise<AdvanceNote> => {
    const currentNotes = getStoredNotes();
    const existingIds = currentNotes
        .map(n => n.id?.split('-')[1])
        .map(idNum => parseInt(idNum || '0', 10))
        .filter(idNum => !isNaN(idNum));
    const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
    const newIdNumber = Math.max(maxId + 1, 300);
    
    const newNote: AdvanceNote = {
        ...noteData,
        id: `ANT-${String(newIdNumber).padStart(3, '0')}`,
        date: new Date().toISOString(),
        history: [{
            date: new Date().toISOString(),
            change: 'Nota de anticipo creada.',
            user: user,
        }]
    };
    const updatedNotes = [newNote, ...currentNotes];
    saveStoredNotes(updatedNotes);
    return Promise.resolve(newNote);
};

export const updateAdvanceNote = (id: string, updates: Partial<AdvanceNote>, user: UserRole): Promise<AdvanceNote | undefined> => {
    let allNotes = getStoredNotes();
    const noteIndex = allNotes.findIndex(n => n.id === id);

    if (noteIndex > -1) {
        const originalNote = allNotes[noteIndex];
        const updatedNote = { ...originalNote, ...updates };

        if (!Array.isArray(updatedNote.history)) {
            updatedNote.history = [];
        }

        updatedNote.history.push({
            date: new Date().toISOString(),
            change: 'Nota de anticipo actualizada.',
            user: user
        });

        allNotes[noteIndex] = updatedNote;
        saveStoredNotes(allNotes);
        return Promise.resolve(updatedNote);
    }
    return Promise.resolve(undefined);
};

export const deleteAdvanceNote = (id: string): Promise<void> => {
    const currentNotes = getStoredNotes();
    const updatedNotes = currentNotes.filter(n => n.id !== id);
    saveStoredNotes(updatedNotes);
    return Promise.resolve();
};

export const setAllAdvanceNotes = (notes: AdvanceNote[]): Promise<void> => {
    saveStoredNotes(notes);
    return Promise.resolve();
};