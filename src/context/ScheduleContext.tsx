import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Appointment, DoctorLeave, EquipmentMaintenance, Promotion, SchedulePlan, WindowConfig } from '../types';
import { initialAppointments, initialDoctorLeaves, initialEquipmentMaintenances, initialPromotions } from '../data/mockData';
import { createPlan } from '../utils';

interface ScheduleContextType {
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  doctorLeaves: DoctorLeave[];
  setDoctorLeaves: React.Dispatch<React.SetStateAction<DoctorLeave[]>>;
  equipmentMaintenances: EquipmentMaintenance[];
  setEquipmentMaintenances: React.Dispatch<React.SetStateAction<EquipmentMaintenance[]>>;
  promotions: Promotion[];
  setPromotions: React.Dispatch<React.SetStateAction<Promotion[]>>;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  viewMode: 'day' | 'week';
  setViewMode: (mode: 'day' | 'week') => void;
  
  windows: WindowConfig;
  toggleWindow: (windowName: keyof WindowConfig) => void;
  
  savedPlans: SchedulePlan[];
  baselinePlan: SchedulePlan | null;
  saveCurrentPlan: (name: string) => void;
  setBaselinePlan: (plan: SchedulePlan | null) => void;
  loadPlan: (plan: SchedulePlan) => void;
  
  selectedAppointmentId: string | null;
  setSelectedAppointmentId: (id: string | null) => void;
  
  addAppointment: (apt: Appointment) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  
  addDoctorLeave: (leave: DoctorLeave) => void;
  deleteDoctorLeave: (id: string) => void;
  
  addEquipmentMaintenance: (maint: EquipmentMaintenance) => void;
  deleteEquipmentMaintenance: (id: string) => void;
  
  importAppointments: (appointments: Appointment[]) => void;
  resetToInitial: () => void;
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(undefined);

export const ScheduleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [doctorLeaves, setDoctorLeaves] = useState<DoctorLeave[]>(initialDoctorLeaves);
  const [equipmentMaintenances, setEquipmentMaintenances] = useState<EquipmentMaintenance[]>(initialEquipmentMaintenances);
  const [promotions, setPromotions] = useState<Promotion[]>(initialPromotions);
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    const day = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
    return monday.toISOString().split('T')[0];
  });
  const [viewMode, setViewMode] = useState<'day' | 'week'>('week');
  
  const [windows, setWindows] = useState<WindowConfig>({
    sandbox: true,
    appointmentList: true,
    ruleSettings: false,
    planComparison: false,
    exportCenter: false,
  });
  
  const [savedPlans, setSavedPlans] = useState<SchedulePlan[]>([]);
  const [baselinePlan, setBaselinePlan] = useState<SchedulePlan | null>(null);
  
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  
  const toggleWindow = useCallback((windowName: keyof WindowConfig) => {
    setWindows(prev => ({ ...prev, [windowName]: !prev[windowName] }));
  }, []);
  
  const saveCurrentPlan = useCallback((name: string) => {
    const plan = createPlan(name, appointments, doctorLeaves, equipmentMaintenances, promotions);
    setSavedPlans(prev => [...prev, plan]);
  }, [appointments, doctorLeaves, equipmentMaintenances, promotions]);
  
  const loadPlan = useCallback((plan: SchedulePlan) => {
    setAppointments([...plan.appointments]);
    setDoctorLeaves([...plan.doctorLeaves]);
    setEquipmentMaintenances([...plan.equipmentMaintenances]);
    setPromotions([...plan.promotions]);
  }, []);
  
  const addAppointment = useCallback((apt: Appointment) => {
    setAppointments(prev => [...prev, apt]);
  }, []);
  
  const updateAppointment = useCallback((id: string, updates: Partial<Appointment>) => {
    setAppointments(prev => prev.map(apt => 
      apt.id === id ? { ...apt, ...updates } : apt
    ));
  }, []);
  
  const deleteAppointment = useCallback((id: string) => {
    setAppointments(prev => prev.filter(apt => apt.id !== id));
    if (selectedAppointmentId === id) {
      setSelectedAppointmentId(null);
    }
  }, [selectedAppointmentId]);
  
  const addDoctorLeave = useCallback((leave: DoctorLeave) => {
    setDoctorLeaves(prev => [...prev, leave]);
  }, []);
  
  const deleteDoctorLeave = useCallback((id: string) => {
    setDoctorLeaves(prev => prev.filter(leave => leave.id !== id));
  }, []);
  
  const addEquipmentMaintenance = useCallback((maint: EquipmentMaintenance) => {
    setEquipmentMaintenances(prev => [...prev, maint]);
  }, []);
  
  const deleteEquipmentMaintenance = useCallback((id: string) => {
    setEquipmentMaintenances(prev => prev.filter(maint => maint.id !== id));
  }, []);
  
  const importAppointments = useCallback((newAppointments: Appointment[]) => {
    setAppointments(prev => [...prev, ...newAppointments]);
  }, []);
  
  const resetToInitial = useCallback(() => {
    setAppointments([...initialAppointments]);
    setDoctorLeaves([...initialDoctorLeaves]);
    setEquipmentMaintenances([...initialEquipmentMaintenances]);
    setPromotions([...initialPromotions]);
  }, []);
  
  return (
    <ScheduleContext.Provider value={{
      appointments,
      setAppointments,
      doctorLeaves,
      setDoctorLeaves,
      equipmentMaintenances,
      setEquipmentMaintenances,
      promotions,
      setPromotions,
      selectedDate,
      setSelectedDate,
      viewMode,
      setViewMode,
      windows,
      toggleWindow,
      savedPlans,
      baselinePlan,
      saveCurrentPlan,
      setBaselinePlan,
      loadPlan,
      selectedAppointmentId,
      setSelectedAppointmentId,
      addAppointment,
      updateAppointment,
      deleteAppointment,
      addDoctorLeave,
      deleteDoctorLeave,
      addEquipmentMaintenance,
      deleteEquipmentMaintenance,
      importAppointments,
      resetToInitial,
    }}>
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedule = (): ScheduleContextType => {
  const context = useContext(ScheduleContext);
  if (context === undefined) {
    throw new Error('useSchedule must be used within a ScheduleProvider');
  }
  return context;
};
