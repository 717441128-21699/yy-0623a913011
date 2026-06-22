import type { Appointment, DoctorLeave, EquipmentMaintenance, Promotion, SchedulePlan } from '../types';

export const formatTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

export const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const addMinutes = (time: string, minutes: number): string => {
  const total = timeToMinutes(time) + minutes;
  return formatTime(total);
};

export const timeOverlap = (
  start1: string, end1: string,
  start2: string, end2: string
): boolean => {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);
  return s1 < e2 && s2 < e1;
};

export const getWeekDates = (baseDate?: string): string[] => {
  const dates: string[] = [];
  const base = baseDate ? new Date(baseDate) : new Date();
  const day = base.getDay();
  const monday = new Date(base);
  monday.setDate(base.getDate() - (day === 0 ? 6 : day - 1));
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}月${day}日`;
};

export const getDayOfWeek = (dateStr: string): string => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const date = new Date(dateStr);
  return days[date.getDay()];
};

export const isWeekend = (dateStr: string): boolean => {
  const date = new Date(dateStr);
  const day = date.getDay();
  return day === 0 || day === 6;
};

export const calculateUtilizationRate = (
  appointments: Appointment[],
  date: string,
  workStart: string = '09:00',
  workEnd: string = '18:00'
): number => {
  const dayAppointments = appointments.filter(a => a.date === date);
  const totalWorkMinutes = timeToMinutes(workEnd) - timeToMinutes(workStart);
  const usedMinutes = dayAppointments.reduce((sum, apt) => sum + apt.duration, 0);
  return Math.round((usedMinutes / totalWorkMinutes) * 100);
};

export const findPeakHours = (
  appointments: Appointment[],
  date: string
): string[] => {
  const dayAppointments = appointments.filter(a => a.date === date);
  const hourCounts: Record<string, number> = {};
  
  for (let h = 9; h < 18; h++) {
    const hourStart = `${h.toString().padStart(2, '0')}:00`;
    const hourEnd = `${(h + 1).toString().padStart(2, '0')}:00`;
    let count = 0;
    dayAppointments.forEach(apt => {
      const aptEnd = addMinutes(apt.startTime, apt.duration);
      if (timeOverlap(apt.startTime, aptEnd, hourStart, hourEnd)) {
        count++;
      }
    });
    hourCounts[hourStart] = count;
  }
  
  const maxCount = Math.max(...Object.values(hourCounts));
  if (maxCount < 3) return [];
  
  return Object.entries(hourCounts)
    .filter(([, count]) => count >= maxCount * 0.8 && count >= 3)
    .map(([hour]) => hour);
};

export const calculateTotalRevenue = (appointments: Appointment[]): number => {
  return appointments.reduce((sum, apt) => sum + apt.price, 0);
};

export const createPlan = (
  name: string,
  appointments: Appointment[],
  doctorLeaves: DoctorLeave[],
  equipmentMaintenances: EquipmentMaintenance[],
  promotions: Promotion[]
): SchedulePlan => {
  return {
    id: `plan-${Date.now()}`,
    name,
    createdAt: new Date().toISOString(),
    appointments: JSON.parse(JSON.stringify(appointments)),
    doctorLeaves: JSON.parse(JSON.stringify(doctorLeaves)),
    equipmentMaintenances: JSON.parse(JSON.stringify(equipmentMaintenances)),
    promotions: JSON.parse(JSON.stringify(promotions)),
  };
};

export const getConflictAppointments = (
  appointments: Appointment[],
  newAppointment: Appointment,
  excludeId?: string
): Appointment[] => {
  return appointments.filter(apt => {
    if (excludeId && apt.id === excludeId) return false;
    if (apt.date !== newAppointment.date) return false;
    const aptEnd = addMinutes(apt.startTime, apt.duration);
    const newEnd = addMinutes(newAppointment.startTime, newAppointment.duration);
    
    const hasDoctorConflict = apt.doctorId === newAppointment.doctorId;
    const hasEquipmentConflict = apt.equipmentId === newAppointment.equipmentId;
    const hasRoomConflict = apt.roomId === newAppointment.roomId;
    const hasTimeConflict = timeOverlap(apt.startTime, aptEnd, newAppointment.startTime, newEnd);
    
    return hasTimeConflict && (hasDoctorConflict || hasEquipmentConflict || hasRoomConflict);
  });
};
