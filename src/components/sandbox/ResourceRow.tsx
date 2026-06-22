import React, { useRef, useState } from 'react';
import type { Appointment, DoctorLeave, EquipmentMaintenance } from '../../types';
import { useSchedule } from '../../context/ScheduleContext';
import AppointmentCard from '../AppointmentCard';
import { timeToMinutes, addMinutes, timeOverlap } from '../../utils';
import { AlertTriangle, Wrench, Coffee } from 'lucide-react';

interface ResourceRowProps {
  resourceType: 'equipment' | 'doctor' | 'room';
  resourceId: string;
  resourceName: string;
  resourceColor: string;
  date: string;
  appointments: Appointment[];
  timeSlots: string[];
  slotHeight: number;
  onDrop: (apt: Appointment, newStartTime: string) => void;
}

const ResourceRow: React.FC<ResourceRowProps> = ({
  resourceType,
  resourceId,
  date,
  appointments,
  timeSlots,
  slotHeight,
  onDrop,
}) => {
  const { doctorLeaves, equipmentMaintenances } = useSchedule();
  const [dragOverTime, setDragOverTime] = useState<string | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  
  const rowAppointments = appointments.filter(apt => {
    if (apt.date !== date) return false;
    if (resourceType === 'equipment') return apt.equipmentId === resourceId;
    if (resourceType === 'doctor') return apt.doctorId === resourceId;
    if (resourceType === 'room') return apt.roomId === resourceId;
    return false;
  });
  
  const leaves: DoctorLeave[] = resourceType === 'doctor'
    ? doctorLeaves.filter(leave => leave.doctorId === resourceId && leave.date === date)
    : [];
  
  const maintenances: EquipmentMaintenance[] = resourceType === 'equipment'
    ? equipmentMaintenances.filter(maint => maint.equipmentId === resourceId && maint.date === date)
    : [];
  
  const workStart = timeToMinutes(timeSlots[0]);
  
  const calculatePosition = (startTime: string, duration: number) => {
    const startMin = timeToMinutes(startTime) - workStart;
    const top = (startMin / 30) * slotHeight;
    const height = (duration / 30) * slotHeight - 2;
    return { top, height };
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!rowRef.current) return;
    
    const rect = rowRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const slotIndex = Math.floor(y / slotHeight);
    if (slotIndex >= 0 && slotIndex < timeSlots.length - 1) {
      setDragOverTime(timeSlots[slotIndex]);
    }
  };
  
  const handleDragLeave = () => {
    setDragOverTime(null);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverTime(null);
    
    if (!rowRef.current || !dragOverTime) return;
    
    try {
      const data = e.dataTransfer.getData('application/json');
      const appointment = JSON.parse(data) as Appointment;
      onDrop(appointment, dragOverTime);
    } catch (err) {
      console.error('Drop error:', err);
    }
  };
  
  const handleDragStart = (e: React.DragEvent, apt: Appointment) => {
    e.dataTransfer.setData('application/json', JSON.stringify(apt));
    e.dataTransfer.effectAllowed = 'move';
  };
  
  const getLeaveStyle = (leave: DoctorLeave) => {
    const startMin = timeToMinutes(leave.startTime) - workStart;
    const endMin = timeToMinutes(leave.endTime) - workStart;
    const top = (startMin / 30) * slotHeight;
    const height = ((endMin - startMin) / 30) * slotHeight;
    return { top, height };
  };
  
  const getMaintenanceStyle = (maint: EquipmentMaintenance) => {
    const bufferStart = addMinutes(maint.startTime, -maint.bufferBefore);
    const bufferEnd = addMinutes(maint.endTime, maint.bufferAfter);
    const startMin = timeToMinutes(bufferStart) - workStart;
    const endMin = timeToMinutes(bufferEnd) - workStart;
    const top = (startMin / 30) * slotHeight;
    const height = ((endMin - startMin) / 30) * slotHeight;
    return { top, height, bufferStart, bufferEnd };
  };
  
  return (
    <div
      ref={rowRef}
      className="relative bg-white border-b border-gray-100 min-h-24"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* 时间网格线 */}
      {timeSlots.slice(0, -1).map((time, idx) => (
        <div
          key={time}
          className={`absolute left-0 right-0 border-t ${idx % 2 === 0 ? 'border-gray-200' : 'border-gray-100 border-dashed'}`}
          style={{ top: idx * slotHeight }}
        />
      ))}
      
      {/* 拖拽指示器 */}
      {dragOverTime && (
        <div
          className="absolute left-0 right-0 h-1 bg-primary-500 z-30"
          style={{ top: timeSlots.indexOf(dragOverTime) * slotHeight - 2 }}
        />
      )}
      
      {/* 医生休假 */}
      {leaves.map(leave => {
        const style = getLeaveStyle(leave);
        const leaveColors: Record<string, string> = {
          leave: 'bg-gray-200',
          meeting: 'bg-blue-100',
          training: 'bg-purple-100',
        };
        const leaveLabels: Record<string, string> = {
          leave: '休假',
          meeting: '会议',
          training: '培训',
        };
        return (
          <div
            key={leave.id}
            className={`absolute left-1 right-1 rounded ${leaveColors[leave.type]} z-10 flex items-center justify-center`}
            style={{ top: style.top, height: style.height }}
          >
            <div className="flex items-center gap-1 text-xs text-gray-600">
              <Coffee size={12} />
              <span>{leaveLabels[leave.type]}: {leave.reason}</span>
            </div>
          </div>
        );
      })}
      
      {/* 仪器保养/校准 */}
      {maintenances.map(maint => {
        const style = getMaintenanceStyle(maint);
        const maintColors: Record<string, string> = {
          maintenance: 'bg-orange-200',
          calibration: 'bg-yellow-200',
          cleaning: 'bg-green-200',
        };
        const maintLabels: Record<string, string> = {
          maintenance: '保养中',
          calibration: '校准中',
          cleaning: '清洁中',
        };
        return (
          <div
            key={maint.id}
            className={`absolute left-1 right-1 rounded ${maintColors[maint.type]} z-10 flex items-center justify-center`}
            style={{ top: style.top, height: style.height }}
          >
            <div className="flex items-center gap-1 text-xs text-gray-700">
              <Wrench size={12} />
              <span>{maintLabels[maint.type]}: {maint.description}</span>
              {maint.bufferBefore > 0 && (
                <span className="text-gray-500 text-[10px]">
                  (前后各{maint.bufferBefore}分钟准备)
                </span>
              )}
            </div>
          </div>
        );
      })}
      
      {/* 预约卡片 */}
      {rowAppointments.map(apt => {
        const pos = calculatePosition(apt.startTime, apt.duration);
        return (
          <AppointmentCard
            key={apt.id}
            appointment={apt}
            style={{ top: pos.top, height: pos.height }}
            onDragStart={handleDragStart}
          />
        );
      })}
      
      {/* 冲突检测提示 */}
      {hasConflicts(rowAppointments) && (
        <div className="absolute top-1 right-1 z-20">
          <AlertTriangle size={16} className="text-red-500" />
        </div>
      )}
    </div>
  );
};

const hasConflicts = (appointments: Appointment[]): boolean => {
  for (let i = 0; i < appointments.length; i++) {
    for (let j = i + 1; j < appointments.length; j++) {
      const a = appointments[i];
      const b = appointments[j];
      const aEnd = addMinutes(a.startTime, a.duration);
      const bEnd = addMinutes(b.startTime, b.duration);
      if (timeOverlap(a.startTime, aEnd, b.startTime, bEnd)) {
        return true;
      }
    }
  }
  return false;
};

export default ResourceRow;
