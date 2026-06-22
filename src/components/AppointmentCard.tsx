import React from 'react';
import type { Appointment } from '../types';
import { useSchedule } from '../context/ScheduleContext';
import { equipments, doctors, treatmentRooms } from '../data/mockData';
import { Clock, User, Stethoscope, Tag } from 'lucide-react';

interface AppointmentCardProps {
  appointment: Appointment;
  style?: React.CSSProperties;
  onDragStart?: (e: React.DragEvent, apt: Appointment) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  compact?: boolean;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({
  appointment,
  style,
  onDragStart,
  onDragEnd,
  compact = false,
}) => {
  const { selectedAppointmentId, setSelectedAppointmentId } = useSchedule();
  
  const equipment = equipments.find(e => e.id === appointment.equipmentId);
  const doctor = doctors.find(d => d.id === appointment.doctorId);
  const room = treatmentRooms.find(r => r.id === appointment.roomId);
  
  const isSelected = selectedAppointmentId === appointment.id;
  
  const statusColors: Record<string, string> = {
    confirmed: 'bg-green-500',
    scheduled: 'bg-blue-500',
    completed: 'bg-gray-400',
    cancelled: 'bg-red-500',
  };
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedAppointmentId(isSelected ? null : appointment.id);
  };
  
  if (compact) {
    return (
      <div
        draggable
        onDragStart={(e) => onDragStart?.(e, appointment)}
        onDragEnd={onDragEnd}
        onClick={handleClick}
        style={{
          ...style,
          backgroundColor: equipment?.color || '#3b82f6',
        }}
        className={`
          absolute left-1 right-1 rounded-md px-1.5 py-0.5 cursor-move
          text-white text-xs overflow-hidden
          transition-all duration-150
          hover:shadow-md hover:z-10
          ${isSelected ? 'ring-2 ring-white ring-offset-1 z-20' : ''}
          ${appointment.isPromotion ? 'border-2 border-dashed border-yellow-300' : ''}
        `}
      >
        <div className="font-medium truncate">{appointment.customerName}</div>
        <div className="text-[10px] opacity-90 truncate">{appointment.treatmentItem}</div>
      </div>
    );
  }
  
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart?.(e, appointment)}
      onDragEnd={onDragEnd}
      onClick={handleClick}
      style={{
        ...style,
        borderLeftColor: equipment?.color || '#3b82f6',
      }}
      className={`
        absolute left-1 right-1 rounded-md bg-white border-l-4 shadow-sm
        cursor-move overflow-hidden
        transition-all duration-150
        hover:shadow-md hover:z-10
        ${isSelected ? 'ring-2 ring-primary-500 z-20' : ''}
        ${appointment.isPromotion ? 'bg-gradient-to-r from-yellow-50 to-orange-50' : ''}
      `}
    >
      <div className="p-2">
        <div className="flex items-center justify-between mb-1">
          <span className="font-semibold text-sm text-gray-800 truncate">
            {appointment.customerName}
          </span>
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${statusColors[appointment.status]}`} />
        </div>
        
        <div className="text-xs text-gray-600 mb-1.5 truncate">
          {appointment.treatmentItem}
        </div>
        
        <div className="flex flex-wrap gap-1.5 text-[10px] text-gray-500">
          <div className="flex items-center gap-0.5">
            <Clock size={10} />
            <span>{appointment.startTime} ({appointment.duration}分钟)</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1.5 text-[10px] text-gray-500 mt-1">
          <div className="flex items-center gap-0.5">
            <User size={10} style={{ color: doctor?.color }} />
            <span>{doctor?.name}</span>
          </div>
          <div className="flex items-center gap-0.5">
            <Stethoscope size={10} style={{ color: equipment?.color }} />
            <span>{equipment?.name}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-1.5">
          <div className="flex items-center gap-0.5 text-[10px] text-gray-400">
            <Tag size={10} />
            <span>¥{appointment.price}</span>
          </div>
          <span className="text-[10px] text-gray-400">
            {room?.name}
          </span>
        </div>
        
        {appointment.isPromotion && (
          <div className="mt-1 text-[10px] text-orange-600 font-medium">
            🔥 {appointment.promotionName}
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
