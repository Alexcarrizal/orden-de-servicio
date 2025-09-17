import { OrderStatus, UserRole, WorkshopSettings } from './types';

export const APP_TITLE = "Gestor de Taller";

export const DEFAULT_WORKSHOP_SETTINGS: WorkshopSettings = {
    name: 'Mi Taller',
    address: '',
    phone: '',
    website: '',
    technicians: ["Juan Pérez", "María García", "Carlos Rodríguez", "Ana Martínez"]
};

export const USER_ROLES: UserRole[] = [UserRole.Technician, UserRole.Admin, UserRole.Receptionist];

export const ORDER_STATUSES: OrderStatus[] = [
    OrderStatus.Pending,
    OrderStatus.Approved,
    OrderStatus.InProgress,
    OrderStatus.Repaired,
    OrderStatus.NotRepaired,
    OrderStatus.Delivered,
    OrderStatus.Cancelled
];

export const DEVICE_TYPES: string[] = ["Laptop", "Desktop", "All-in-One", "Tablet", "Smartphone", "Otro"];

export const STATUS_COLORS: Record<OrderStatus, string> = {
    [OrderStatus.Pending]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/60 dark:text-yellow-200',
    [OrderStatus.Approved]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200',
    [OrderStatus.InProgress]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200',
    [OrderStatus.Repaired]: 'bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-200',
    [OrderStatus.NotRepaired]: 'bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-200',
    [OrderStatus.Delivered]: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
    [OrderStatus.Cancelled]: 'bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-200',
};

export const FREQUENT_CLIENT_VISITS = 5;