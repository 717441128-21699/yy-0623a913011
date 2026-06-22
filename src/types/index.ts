export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialties: string[];
  color: string;
  avatar?: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: string;
  model: string;
  color: string;
  status: 'normal' | 'maintenance' | 'calibration';
}

export interface TreatmentRoom {
  id: string;
  name: string;
  type: string;
  equipmentIds: string[];
  color: string;
}

export interface Appointment {
  id: string;
  customerName: string;
  phone?: string;
  treatmentItem: string;
  equipmentId: string;
  doctorId: string;
  roomId: string;
  date: string;
  startTime: string;
  duration: number;
  price: number;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  isPromotion?: boolean;
  promotionName?: string;
}

export interface DoctorLeave {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
  type: 'leave' | 'meeting' | 'training';
}

export interface EquipmentMaintenance {
  id: string;
  equipmentId: string;
  date: string;
  startTime: string;
  endTime: string;
  type: 'maintenance' | 'calibration' | 'cleaning';
  description: string;
  bufferBefore: number;
  bufferAfter: number;
}

export interface Promotion {
  id: string;
  name: string;
  date: string;
  startTime: string;
  endTime: string;
  treatmentItem: string;
  equipmentId: string;
  doctorId: string;
  roomId: string;
  discountRate: number;
  estimatedCustomers: number;
  pricePerCustomer: number;
}

export interface SchedulePlan {
  id: string;
  name: string;
  createdAt: string;
  appointments: Appointment[];
  doctorLeaves: DoctorLeave[];
  equipmentMaintenances: EquipmentMaintenance[];
  promotions: Promotion[];
}

export interface TimeSlot {
  time: string;
  hour: number;
  minute: number;
}

export interface DayStats {
  date: string;
  totalAppointments: number;
  totalRevenue: number;
  utilizationRate: number;
  peakHours: string[];
  idleSlots: number;
}

export type ResourceType = 'doctor' | 'equipment' | 'room';

export interface DragItem {
  id: string;
  type: 'appointment' | 'promotion';
  data: Appointment | Promotion;
}

export interface WindowConfig {
  sandbox: boolean;
  appointmentList: boolean;
  ruleSettings: boolean;
  planComparison: boolean;
  exportCenter: boolean;
}
