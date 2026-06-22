import React, { useState, useMemo, useRef } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { equipments, doctors, treatmentRooms } from '../data/mockData';
import type { Appointment } from '../types';
import { formatDate, getDayOfWeek, calculateTotalRevenue } from '../utils';
import { Search, Filter, Plus, Upload, Trash2, DollarSign, Clock, User, Stethoscope, Calendar } from 'lucide-react';

const AppointmentList: React.FC = () => {
  const {
    appointments,
    selectedAppointmentId,
    setSelectedAppointmentId,
    addAppointment,
    deleteAppointment,
    importAppointments,
    selectedDate,
  } = useSchedule();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('all');
  const [showImport, setShowImport] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newAppointment, setNewAppointment] = useState<Partial<Appointment>>({
    customerName: '',
    treatmentItem: '',
    equipmentId: equipments[0]?.id || '',
    doctorId: doctors[0]?.id || '',
    roomId: treatmentRooms[0]?.id || '',
    date: selectedDate,
    startTime: '09:00',
    duration: 60,
    price: 0,
    status: 'scheduled',
  });
  
  const filteredAppointments = useMemo(() => {
    return appointments
      .filter(apt => {
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          return (
            apt.customerName.toLowerCase().includes(query) ||
            apt.treatmentItem.toLowerCase().includes(query)
          );
        }
        return true;
      })
      .filter(apt => {
        if (filterStatus === 'all') return true;
        return apt.status === filterStatus;
      })
      .filter(apt => {
        if (filterDate === 'all') return true;
        if (filterDate === 'today') {
          return apt.date === new Date().toISOString().split('T')[0];
        }
        if (filterDate === 'week') {
          const weekStart = new Date(selectedDate);
          const weekEnd = new Date(selectedDate);
          weekEnd.setDate(weekStart.getDate() + 6);
          const aptDate = new Date(apt.date);
          return aptDate >= weekStart && aptDate <= weekEnd;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.startTime.localeCompare(b.startTime);
      });
  }, [appointments, searchQuery, filterStatus, filterDate, selectedDate]);
  
  const totalRevenue = useMemo(() => calculateTotalRevenue(filteredAppointments), [filteredAppointments]);
  
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const lines = content.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        
        const imported: Appointment[] = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          const obj: Record<string, string> = {};
          headers.forEach((h, idx) => {
            obj[h] = values[idx] || '';
          });
          
          if (obj.customerName && obj.treatmentItem) {
            imported.push({
              id: `imported-${Date.now()}-${i}`,
              customerName: obj.customerName || '',
              phone: obj.phone,
              treatmentItem: obj.treatmentItem || '',
              equipmentId: obj.equipmentId || equipments.find(e => e.name === obj.equipmentName)?.id || equipments[0].id,
              doctorId: obj.doctorId || doctors.find(d => d.name === obj.doctorName)?.id || doctors[0].id,
              roomId: obj.roomId || treatmentRooms.find(r => r.name === obj.roomName)?.id || treatmentRooms[0].id,
              date: obj.date || selectedDate,
              startTime: obj.startTime || '09:00',
              duration: parseInt(obj.duration) || 60,
              price: parseFloat(obj.price) || 0,
              status: (obj.status as Appointment['status']) || 'scheduled',
              notes: obj.notes,
            });
          }
        }
        
        if (imported.length > 0) {
          importAppointments(imported);
          alert(`成功导入 ${imported.length} 条预约`);
        }
      } catch (err) {
        alert('导入失败，请检查文件格式');
        console.error(err);
      }
    };
    reader.readAsText(file);
    setShowImport(false);
  };
  
  const handleAddAppointment = () => {
    if (!newAppointment.customerName || !newAppointment.treatmentItem) {
      alert('请填写顾客姓名和项目名称');
      return;
    }
    
    const apt: Appointment = {
      id: `apt-${Date.now()}`,
      customerName: newAppointment.customerName || '',
      treatmentItem: newAppointment.treatmentItem || '',
      equipmentId: newAppointment.equipmentId || '',
      doctorId: newAppointment.doctorId || '',
      roomId: newAppointment.roomId || '',
      date: newAppointment.date || selectedDate,
      startTime: newAppointment.startTime || '09:00',
      duration: newAppointment.duration || 60,
      price: newAppointment.price || 0,
      status: newAppointment.status || 'scheduled',
      notes: newAppointment.notes,
    };
    
    addAppointment(apt);
    setShowAddModal(false);
    setNewAppointment({
      customerName: '',
      treatmentItem: '',
      equipmentId: equipments[0]?.id || '',
      doctorId: doctors[0]?.id || '',
      roomId: treatmentRooms[0]?.id || '',
      date: selectedDate,
      startTime: '09:00',
      duration: 60,
      price: 0,
      status: 'scheduled',
    });
  };
  
  const handleDragStart = (e: React.DragEvent, apt: Appointment) => {
    e.dataTransfer.setData('application/json', JSON.stringify(apt));
    e.dataTransfer.effectAllowed = 'move';
  };
  
  const statusLabels: Record<string, string> = {
    confirmed: '已确认',
    scheduled: '待确认',
    completed: '已完成',
    cancelled: '已取消',
  };
  
  const statusColors: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-700',
    scheduled: 'bg-blue-100 text-blue-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
  };
  
  return (
    <div className="h-full flex flex-col bg-white">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800">预约列表</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowImport(true)}
              className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md flex items-center gap-1.5 transition-colors"
            >
              <Upload size={14} />
              导入
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 py-1.5 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md flex items-center gap-1.5 transition-colors"
            >
              <Plus size={14} />
              新增
            </button>
          </div>
        </div>
        
        {/* 搜索和筛选 */}
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜索顾客或项目..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-sm border border-gray-200 rounded-md px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">全部状态</option>
              <option value="confirmed">已确认</option>
              <option value="scheduled">待确认</option>
              <option value="completed">已完成</option>
              <option value="cancelled">已取消</option>
            </select>
            
            <select
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="text-sm border border-gray-200 rounded-md px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">全部日期</option>
              <option value="today">今天</option>
              <option value="week">本周</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* 统计 */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between text-sm">
        <span className="text-gray-600">
          共 <span className="font-semibold text-gray-800">{filteredAppointments.length}</span> 条预约
        </span>
        <div className="flex items-center gap-1 text-green-600">
          <DollarSign size={16} />
          <span className="font-semibold">¥{totalRevenue.toLocaleString()}</span>
        </div>
      </div>
      
      {/* 列表 */}
      <div className="flex-1 overflow-y-auto">
        {filteredAppointments.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <Calendar size={48} className="mx-auto mb-2 opacity-50" />
              <p>暂无预约记录</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredAppointments.map(apt => {
              const equipment = equipments.find(e => e.id === apt.equipmentId);
              const doctor = doctors.find(d => d.id === apt.doctorId);
              const isSelected = selectedAppointmentId === apt.id;
              
              return (
                <div
                  key={apt.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, apt)}
                  onClick={() => setSelectedAppointmentId(isSelected ? null : apt.id)}
                  className={`
                    p-3 cursor-move hover:bg-gray-50 transition-colors
                    ${isSelected ? 'bg-primary-50 border-l-4 border-primary-500' : 'border-l-4 border-transparent'}
                    ${apt.isPromotion ? 'bg-gradient-to-r from-yellow-50 to-transparent' : ''}
                  `}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-800 truncate">{apt.customerName}</span>
                        <span className={`px-1.5 py-0.5 text-xs rounded-full ${statusColors[apt.status]}`}>
                          {statusLabels[apt.status]}
                        </span>
                        {apt.isPromotion && (
                          <span className="px-1.5 py-0.5 text-xs bg-orange-100 text-orange-700 rounded-full">
                            活动
                          </span>
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2 truncate">
                        {apt.treatmentItem}
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <Clock size={12} />
                          <span>{formatDate(apt.date)} {getDayOfWeek(apt.date)} {apt.startTime}</span>
                          <span className="text-gray-400">({apt.duration}分钟)</span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <User size={12} style={{ color: doctor?.color }} />
                          <span>{doctor?.name}</span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Stethoscope size={12} style={{ color: equipment?.color }} />
                          <span>{equipment?.name}</span>
                        </div>
                        
                        <div className="text-green-600 font-medium">
                          ¥{apt.price}
                        </div>
                      </div>
                      
                      {apt.notes && (
                        <div className="mt-1 text-xs text-gray-400 truncate">
                          备注: {apt.notes}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1 ml-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteAppointment(apt.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* 导入弹窗 */}
      {showImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">导入预约清单</h3>
            <p className="text-sm text-gray-600 mb-4">
              支持 CSV 格式文件，需包含以下字段：customerName, treatmentItem, date, startTime, duration, price 等
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleImport}
              className="hidden"
            />
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowImport(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors"
              >
                选择文件
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 新增弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-[480px] max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">新增预约</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">顾客姓名</label>
                  <input
                    type="text"
                    value={newAppointment.customerName || ''}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, customerName: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">项目名称</label>
                  <input
                    type="text"
                    value={newAppointment.treatmentItem || ''}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, treatmentItem: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">仪器</label>
                  <select
                    value={newAppointment.equipmentId || ''}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, equipmentId: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {equipments.map(e => (
                      <option key={e.id} value={e.id}>{e.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">医生</label>
                  <select
                    value={newAppointment.doctorId || ''}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, doctorId: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">治疗间</label>
                  <select
                    value={newAppointment.roomId || ''}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, roomId: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {treatmentRooms.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                  <input
                    type="date"
                    value={newAppointment.date || ''}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                  <input
                    type="time"
                    value={newAppointment.startTime || ''}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">时长(分钟)</label>
                  <input
                    type="number"
                    value={newAppointment.duration || 60}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">价格</label>
                  <input
                    type="number"
                    value={newAppointment.price || 0}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
                  <select
                    value={newAppointment.status || 'scheduled'}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, status: e.target.value as Appointment['status'] }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="scheduled">待确认</option>
                    <option value="confirmed">已确认</option>
                    <option value="completed">已完成</option>
                    <option value="cancelled">已取消</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
                <textarea
                  value={newAppointment.notes || ''}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows={2}
                />
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddAppointment}
                className="px-4 py-2 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors"
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentList;
