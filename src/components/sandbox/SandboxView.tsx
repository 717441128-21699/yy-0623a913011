import React, { useState, useMemo } from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import { equipments, doctors, treatmentRooms, timeSlots } from '../../data/mockData';
import ResourceRow from './ResourceRow';
import type { Appointment } from '../../types';
import { getWeekDates, formatDate, getDayOfWeek, isWeekend, calculateUtilizationRate, findPeakHours, calculateTotalRevenue, timeOverlap, addMinutes } from '../../utils';
import { ChevronLeft, ChevronRight, Calendar, Activity, TrendingUp, Clock, AlertCircle } from 'lucide-react';

type ViewMode = 'equipment' | 'doctor' | 'room';

const SandboxView: React.FC = () => {
  const {
    appointments,
    selectedDate,
    setSelectedDate,
    updateAppointment,
  } = useSchedule();
  
  const [resourceViewMode, setResourceViewMode] = useState<ViewMode>('equipment');
  const [showStats, setShowStats] = useState(true);
  
  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);
  
  const slotHeight = 36;
  
  const navigateWeek = (direction: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + direction * 7);
    setSelectedDate(date.toISOString().split('T')[0]);
  };
  
  const handleDrop = (apt: Appointment, newStartTime: string, date: string) => {
    updateAppointment(apt.id, {
      startTime: newStartTime,
      date,
    });
  };
  
  const resources = useMemo(() => {
    switch (resourceViewMode) {
      case 'equipment':
        return equipments.map(e => ({ id: e.id, name: e.name, color: e.color, type: 'equipment' as const }));
      case 'doctor':
        return doctors.map(d => ({ id: d.id, name: d.name, color: d.color, type: 'doctor' as const }));
      case 'room':
        return treatmentRooms.map(r => ({ id: r.id, name: r.name, color: r.color, type: 'room' as const }));
    }
  }, [resourceViewMode]);
  
  const dayStats = useMemo(() => {
    return weekDates.map(date => {
      const dayApts = appointments.filter(a => a.date === date);
      return {
        date,
        total: dayApts.length,
        revenue: calculateTotalRevenue(dayApts),
        utilization: calculateUtilizationRate(appointments, date),
        peakHours: findPeakHours(appointments, date),
      };
    });
  }, [weekDates, appointments]);
  
  const hasConflicts = useMemo(() => {
    const conflicts: { date: string; resourceId: string; count: number }[] = [];
    
    weekDates.forEach(date => {
      resources.forEach(resource => {
        const resourceApts = appointments.filter(apt => {
          if (apt.date !== date) return false;
          if (resourceViewMode === 'equipment') return apt.equipmentId === resource.id;
          if (resourceViewMode === 'doctor') return apt.doctorId === resource.id;
          if (resourceViewMode === 'room') return apt.roomId === resource.id;
          return false;
        });
        
        let conflictCount = 0;
        for (let i = 0; i < resourceApts.length; i++) {
          for (let j = i + 1; j < resourceApts.length; j++) {
            const a = resourceApts[i];
            const b = resourceApts[j];
            const aEnd = addMinutes(a.startTime, a.duration);
            const bEnd = addMinutes(b.startTime, b.duration);
            if (timeOverlap(a.startTime, aEnd, b.startTime, bEnd)) {
              conflictCount++;
            }
          }
        }
        
        if (conflictCount > 0) {
          conflicts.push({ date, resourceId: resource.id, count: conflictCount });
        }
      });
    });
    
    return conflicts;
  }, [weekDates, appointments, resources, resourceViewMode]);
  
  const totalWeekRevenue = useMemo(() => {
    return dayStats.reduce((sum, day) => sum + day.revenue, 0);
  }, [dayStats]);
  
  const totalWeekAppointments = useMemo(() => {
    return dayStats.reduce((sum, day) => sum + day.total, 0);
  }, [dayStats]);
  
  const avgUtilization = useMemo(() => {
    if (dayStats.length === 0) return 0;
    return Math.round(dayStats.reduce((sum, day) => sum + day.utilization, 0) / dayStats.length);
  }, [dayStats]);
  
  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* 顶部工具栏 */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold text-gray-800">沙盘视图</h2>
          
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setResourceViewMode('equipment')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                resourceViewMode === 'equipment'
                  ? 'bg-white shadow text-primary-600 font-medium'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              按仪器
            </button>
            <button
              onClick={() => setResourceViewMode('doctor')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                resourceViewMode === 'doctor'
                  ? 'bg-white shadow text-primary-600 font-medium'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              按医生
            </button>
            <button
              onClick={() => setResourceViewMode('room')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                resourceViewMode === 'room'
                  ? 'bg-white shadow text-primary-600 font-medium'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              按治疗间
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* 周导航 */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateWeek(-1)}
              className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-md">
              <Calendar size={16} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700">
                {formatDate(weekDates[0])} - {formatDate(weekDates[6])}
              </span>
            </div>
            <button
              onClick={() => navigateWeek(1)}
              className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          
          <button
            onClick={() => setShowStats(!showStats)}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors flex items-center gap-1.5 ${
              showStats ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Activity size={16} />
            统计
          </button>
        </div>
      </div>
      
      {/* 统计概览 */}
      {showStats && (
        <div className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <Calendar size={16} />
                <span className="text-sm font-medium">本周预约</span>
              </div>
              <div className="text-2xl font-bold text-blue-700">{totalWeekAppointments} 单</div>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3">
              <div className="flex items-center gap-2 text-green-600 mb-1">
                <TrendingUp size={16} />
                <span className="text-sm font-medium">预估收入</span>
              </div>
              <div className="text-2xl font-bold text-green-700">¥{totalWeekRevenue.toLocaleString()}</div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3">
              <div className="flex items-center gap-2 text-purple-600 mb-1">
                <Clock size={16} />
                <span className="text-sm font-medium">平均利用率</span>
              </div>
              <div className="text-2xl font-bold text-purple-700">{avgUtilization}%</div>
            </div>
            
            <div className={`rounded-lg p-3 ${hasConflicts.length > 0 ? 'bg-gradient-to-br from-red-50 to-red-100' : 'bg-gradient-to-br from-gray-50 to-gray-100'}`}>
              <div className={`flex items-center gap-2 mb-1 ${hasConflicts.length > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                <AlertCircle size={16} />
                <span className="text-sm font-medium">排程冲突</span>
              </div>
              <div className={`text-2xl font-bold ${hasConflicts.length > 0 ? 'text-red-700' : 'text-gray-700'}`}>
                {hasConflicts.length} 处
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 主内容区域 - 周视图 */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-max">
          {/* 日期头部 */}
          <div className="sticky top-0 z-20 bg-white border-b border-gray-200">
            <div className="flex">
              {/* 资源列头 */}
              <div className="w-40 flex-shrink-0 border-r border-gray-200 bg-gray-50">
                <div className="h-16 flex items-center justify-center text-sm font-medium text-gray-600">
                  {resourceViewMode === 'equipment' ? '仪器' : resourceViewMode === 'doctor' ? '医生' : '治疗间'}
                </div>
              </div>
              
              {/* 日期列 */}
              {weekDates.map((date, idx) => {
                const isToday = date === new Date().toISOString().split('T')[0];
                const weekend = isWeekend(date);
                const stats = dayStats[idx];
                
                return (
                  <div
                    key={date}
                    className={`flex-1 min-w-[140px] border-r border-gray-200 ${
                      weekend ? 'bg-orange-50' : isToday ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="h-16 flex flex-col items-center justify-center">
                      <div className="flex items-center gap-1">
                        <span className={`text-sm font-semibold ${
                          isToday ? 'text-blue-600' : weekend ? 'text-orange-600' : 'text-gray-800'
                        }`}>
                          {getDayOfWeek(date)}
                        </span>
                        {isToday && (
                          <span className="text-xs bg-blue-500 text-white px-1.5 py-0.5 rounded">今天</span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">{formatDate(date)}</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">{stats.total}单</span>
                        <span className="text-xs text-gray-400">利用率{stats.utilization}%</span>
                      </div>
                      {stats.peakHours.length > 0 && (
                        <div className="text-xs text-orange-500 mt-0.5">
                          高峰: {stats.peakHours.slice(0, 2).join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* 资源行 */}
          {resources.map(resource => (
            <div key={resource.id} className="flex border-b border-gray-200">
              {/* 资源名称 */}
              <div 
                className="w-40 flex-shrink-0 border-r border-gray-200 bg-gray-50 p-3"
                style={{ borderLeft: `4px solid ${resource.color}` }}
              >
                <div className="font-medium text-sm text-gray-800 truncate">{resource.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {resource.type === 'equipment' && equipments.find(e => e.id === resource.id)?.model}
                  {resource.type === 'doctor' && doctors.find(d => d.id === resource.id)?.title}
                  {resource.type === 'room' && treatmentRooms.find(r => r.id === resource.id)?.type}
                </div>
              </div>
              
              {/* 每日排班 */}
              {weekDates.map(date => {
                const weekend = isWeekend(date);
                return (
                  <div
                    key={`${resource.id}-${date}`}
                    className={`flex-1 min-w-[140px] border-r border-gray-200 relative ${
                      weekend ? 'bg-orange-50/30' : ''
                    }`}
                    style={{ minHeight: slotHeight * (timeSlots.length - 1) }}
                  >
                    <ResourceRow
                      resourceType={resource.type}
                      resourceId={resource.id}
                      resourceName={resource.name}
                      resourceColor={resource.color}
                      date={date}
                      appointments={appointments}
                      timeSlots={timeSlots}
                      slotHeight={slotHeight}
                      onDrop={(apt, startTime) => handleDrop(apt, startTime, date)}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      
      {/* 底部时间轴参考 */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center gap-4 text-xs text-gray-500">
        <span>时间轴参考:</span>
        <div className="flex gap-2">
          {timeSlots.filter((_, i) => i % 2 === 0).map(time => (
            <span key={time} className="px-2 py-1 bg-gray-100 rounded">{time}</span>
          ))}
        </div>
        <span className="ml-auto">拖拽预约卡片可调整时段和日期</span>
      </div>
    </div>
  );
};

export default SandboxView;
