import { WorkshopSettings } from '../types';
import { DEFAULT_WORKSHOP_SETTINGS } from '../constants';

const SETTINGS_KEY = 'workshop_manager_settings';
const PIN_KEY = 'workshop_manager_pin';
const DEFAULT_PIN = '1234';


export const getWorkshopSettings = (): WorkshopSettings => {
    try {
        const settingsJson = localStorage.getItem(SETTINGS_KEY);
        if (settingsJson) {
            const parsedSettings = JSON.parse(settingsJson);
            // Backwards compatibility: ensure technicians array exists
            if (!('technicians' in parsedSettings) || !Array.isArray(parsedSettings.technicians)) {
                parsedSettings.technicians = DEFAULT_WORKSHOP_SETTINGS.technicians;
            }
            return parsedSettings;
        }
    } catch (error) {
        console.error("Error reading settings from localStorage", error);
    }
    return DEFAULT_WORKSHOP_SETTINGS;
};

export const saveWorkshopSettings = (settings: WorkshopSettings): void => {
    try {
        const settingsJson = JSON.stringify(settings);
        localStorage.setItem(SETTINGS_KEY, settingsJson);
    } catch (error) {
        console.error("Error saving settings to localStorage", error);
    }
};

export const getPin = (): string => {
    const storedPin = localStorage.getItem(PIN_KEY);
    if (!storedPin) {
        localStorage.setItem(PIN_KEY, DEFAULT_PIN);
        return DEFAULT_PIN;
    }
    return storedPin;
}

export const savePin = (pin: string): void => {
    localStorage.setItem(PIN_KEY, pin);
}

export const checkPin = (pin: string): boolean => {
    // Ensure the pin is initialized if it doesn't exist
    const currentPin = getPin();
    return pin === currentPin;
}