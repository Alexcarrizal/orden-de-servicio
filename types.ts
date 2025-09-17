export enum UserRole {
  Admin = 'Administrador',
  Technician = 'Técnico',
  Receptionist = 'Recepcionista',
}

export enum OrderStatus {
  Pending = 'En Revisión',
  Approved = 'Aprobado',
  InProgress = 'En Reparación',
  Repaired = 'Reparado',
  NotRepaired = 'No Reparado',
  Delivered = 'Entregado',
  Cancelled = 'Cancelado',
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  visitCount: number;
}

export interface Device {
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  pin?: string;
}

export interface ServiceOrder {
  id: string;
  clientId: string;
  device: Device;
  entryDate: string;
  reportedProblem: string;
  technicalDiagnosis: string;
  status: OrderStatus;
  estimatedCost: number;
  finalCost: number;
  advancePayment?: number;
  observations: string;
  assignedTechnician: string;
  history: {
    date: string;
    change: string;
    user: string;
  }[];
  discountApplied?: boolean;
  warranty?: string;
  nonRepairReason?: string;
  visitPointAwarded?: boolean;
}

export interface ServiceOrderWithClient extends ServiceOrder {
    client: Client;
}

export interface AdvanceNote {
  id: string;
  clientId: string;
  date: string;
  concept: string;
  totalAmount: number;
  advanceAmount: number;
  history: {
    date: string;
    change: string;
    user: string;
  }[];
}

export interface AdvanceNoteWithClient extends AdvanceNote {
  client: Client;
}


export interface WorkshopSettings {
  name: string;
  address: string;
  phone: string;
  website: string;
  technicians: string[];
}

export interface Repair {
  id: string;
  name: string;
  description: string;
  price: number;
}