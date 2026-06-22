import React, { useState } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { doctors, equipments } from '../data/mockData';
import type { DoctorLeave, EquipmentMaintenance, Promotion } from '../types';
import { formatDate, getDayOfWeek } from '../utils';
import { Calendar, Clock, Wrench, User, X, Plus, Trash2, Sparkles, DollarSign } from 'lucide-react';

const RuleSettings: React.FC = () => {
  const {
    doctorLeaves,
    equipmentMaintenances,
    promotions,
    addDoctorLeave,
    deleteDoctorLeave,
    addEquipmentMaintenance,
    deleteEquipmentMaintenance,
    selectedDate,
  } = useSchedule();
  
  const [activeTab, setActiveTab] = useState<'leave' | 'maintenance' | 'promotion'>('leave');
  
  const [showAddLeave, setShowAddLeave] = useState(false);
  const [showAddMaintenance, setShowAddMaintenance] = useState(false);
  const [showAddPromotion, setShowAddPromotion] = useState(false);
  
  const [newLeave, setNewLeave] = useState<Partial<DoctorLeave>>({
    doctorId: doctors[0]?.id || '',
    date: selectedDate,
    startTime: '09:00',
    endTime: '18:00',
    reason: '',
    type: 'leave',
  });
  
  const [newMaintenance, setNewMaintenance] = useState<Partial<EquipmentMaintenance>>({
    equipmentId: equipments[0]?.id || '',
    date: selectedDate,
    startTime: '10:00',
    endTime: '12:00',
    type: 'maintenance',
    description: '',
    bufferBefore: 15,
    bufferAfter: 15,
  });
  
  const [newPromotion, setNewPromotion] = useState<Partial<Promotion>>({
    name: '',
    date: selectedDate,
    startTime: '09:00',
    endTime: '17:00',
    treatmentItem: '',
    equipmentId: equipments[0]?.id || '',
    doctorId: doctors[0]?.id || '',
    discountRate: 0.8,
    estimatedCustomers: 10,
    pricePerCustomer: 1000,
  });
  
  const handleAddLeave = () => {
    if (!newLeave.reason) {
      alert('请填写原因');
      return;
    }
    
    const leave: DoctorLeave = {
      id: `leave-${Date.now()}`,
      doctorId: newLeave.doctorId || '',
      date: newLeave.date || '',
      startTime: newLeave.startTime || '',
      endTime: newLeave.endTime || '',
      reason: newLeave.reason || '',
      type: newLeave.type || 'leave',
    };
    
    addDoctorLeave(leave);
    setShowAddLeave(false);
    setNewLeave({
      doctorId: doctors[0]?.id || '',
      date: selectedDate,
      startTime: '09:00',
      endTime: '18:00',
      reason: '',
      type: 'leave',
    });
  };
  
  const handleAddMaintenance = () => {
    if (!newMaintenance.description) {
      alert('请填写描述');
      return;
    }
    
    const maint: EquipmentMaintenance = {
      id: `maint-${Date.now()}`,
      equipmentId: newMaintenance.equipmentId || '',
      date: newMaintenance.date || '',
      startTime: newMaintenance.startTime || '',
      endTime: newMaintenance.endTime || '',
      type: newMaintenance.type || 'maintenance',
      description: newMaintenance.description || '',
      bufferBefore: newMaintenance.bufferBefore || 0,
      bufferAfter: newMaintenance.bufferAfter || 0,
    };
    
    addEquipmentMaintenance(maint);
    setShowAddMaintenance(false);
    setNewMaintenance({
      equipmentId: equipments[0]?.id || '',
      date: selectedDate,
      startTime: '10:00',
      endTime: '12:00',
      type: 'maintenance',
      description: '',
      bufferBefore: 15,
      bufferAfter: 15,
    });
  };
  
  const handleAddPromotion = () => {
    if (!newPromotion.name || !newPromotion.treatmentItem) {
      alert('请填写活动名称和项目');
      return;
    }
    setShowAddPromotion(false);
    alert('促销活动已添加（模拟功能）');
  };
  
  const leaveTypeLabels: Record<string, string> = {
    leave: '休假',
    meeting: '会议',
    training: '培训',
  };
  
  const leaveTypeColors: Record<string, string> = {
    leave: 'bg-gray-100 text-gray-700',
    meeting: 'bg-blue-100 text-blue-700',
    training: 'bg-purple-100 text-purple-700',
  };
  
  const maintTypeLabels: Record<string, string> = {
    maintenance: '保养',
    calibration: '校准',
    cleaning: '清洁',
  };
  
  const maintTypeColors: Record<string, string> = {
    maintenance: 'bg-orange-100 text-orange-700',
    calibration: 'bg-yellow-100 text-yellow-700',
    cleaning: 'bg-green-100 text-green-700',
  };
  
  return (
    <div className="h-full flex flex-col bg-white">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">规则设置</h2>
        
        {/* 标签页 */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('leave')}
            className={`flex-1 px-3 py-1.5 text-sm rounded-md transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'leave'
                ? 'bg-white shadow text-primary-600 font-medium'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <User size={14} />
            医生休假
          </button>
          <button
            onClick={() => setActiveTab('maintenance')}
            className={`flex-1 px-3 py-1.5 text-sm rounded-md transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'maintenance'
                ? 'bg-white shadow text-primary-600 font-medium'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Wrench size={14} />
            仪器保养
          </button>
          <button
            onClick={() => setActiveTab('promotion')}
            className={`flex-1 px-3 py-1.5 text-sm rounded-md transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'promotion'
                ? 'bg-white shadow text-primary-600 font-medium'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Sparkles size={14} />
            促销活动
          </button>
        </div>
      </div>
      
      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* 医生休假 */}
        {activeTab === 'leave' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-600">
                共 {doctorLeaves.length} 条休假记录
              </span>
              <button
                onClick={() => setShowAddLeave(true)}
                className="px-3 py-1.5 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md flex items-center gap-1.5 transition-colors"
              >
                <Plus size={14} />
                添加休假
              </button>
            </div>
            
            {doctorLeaves.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Calendar size={40} className="mx-auto mb-2 opacity-50" />
                <p>暂无休假安排</p>
              </div>
            ) : (
              <div className="space-y-3">
                {doctorLeaves.map(leave => {
                  const doctor = doctors.find(d => d.id === leave.doctorId);
                  return (
                    <div
                      key={leave.id}
                      className="p-3 bg-gray-50 rounded-lg border border-gray-100"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
                            style={{ backgroundColor: doctor?.color }}
                          >
                            {doctor?.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-sm text-gray-800">{doctor?.name}</div>
                            <div className="text-xs text-gray-500">{doctor?.title}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteDoctorLeave(leave.id)}
                          className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      
                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar size={14} className="text-gray-400" />
                          <span className="text-gray-600">
                            {formatDate(leave.date)} {getDayOfWeek(leave.date)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock size={14} className="text-gray-400" />
                          <span className="text-gray-600">
                            {leave.startTime} - {leave.endTime}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-xs rounded-full ${leaveTypeColors[leave.type]}`}>
                            {leaveTypeLabels[leave.type]}
                          </span>
                          <span className="text-sm text-gray-500">{leave.reason}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        
        {/* 仪器保养 */}
        {activeTab === 'maintenance' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-600">
                共 {equipmentMaintenances.length} 条保养记录
              </span>
              <button
                onClick={() => setShowAddMaintenance(true)}
                className="px-3 py-1.5 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md flex items-center gap-1.5 transition-colors"
              >
                <Plus size={14} />
                添加保养
              </button>
            </div>
            
            {equipmentMaintenances.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Wrench size={40} className="mx-auto mb-2 opacity-50" />
                <p>暂无保养安排</p>
              </div>
            ) : (
              <div className="space-y-3">
                {equipmentMaintenances.map(maint => {
                  const equipment = equipments.find(e => e.id === maint.equipmentId);
                  return (
                    <div
                      key={maint.id}
                      className="p-3 bg-gray-50 rounded-lg border border-gray-100"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium"
                            style={{ backgroundColor: equipment?.color }}
                          >
                            {equipment?.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-sm text-gray-800">{equipment?.name}</div>
                            <div className="text-xs text-gray-500">{equipment?.model}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteEquipmentMaintenance(maint.id)}
                          className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      
                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar size={14} className="text-gray-400" />
                          <span className="text-gray-600">
                            {formatDate(maint.date)} {getDayOfWeek(maint.date)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock size={14} className="text-gray-400" />
                          <span className="text-gray-600">
                            {maint.startTime} - {maint.endTime}
                          </span>
                          {(maint.bufferBefore > 0 || maint.bufferAfter > 0) && (
                            <span className="text-xs text-orange-500">
                              (前后各{maint.bufferBefore}分钟缓冲)
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-xs rounded-full ${maintTypeColors[maint.type]}`}>
                            {maintTypeLabels[maint.type]}
                          </span>
                          <span className="text-sm text-gray-500">{maint.description}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
              <div className="text-sm text-yellow-700 font-medium mb-1">
                ⚠️ 仪器保养提示
              </div>
              <p className="text-xs text-yellow-600">
                仪器保养/校准期间，相关时间段会在沙盘中灰色显示，
                并自动预留前后清洁和试机时间，无法安排预约。
              </p>
            </div>
          </div>
        )}
        
        {/* 促销活动 */}
        {activeTab === 'promotion' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-600">
                共 {promotions.length} 个促销活动
              </span>
              <button
                onClick={() => setShowAddPromotion(true)}
                className="px-3 py-1.5 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md flex items-center gap-1.5 transition-colors"
              >
                <Plus size={14} />
                添加活动
              </button>
            </div>
            
            {promotions.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Sparkles size={40} className="mx-auto mb-2 opacity-50" />
                <p>暂无促销活动</p>
              </div>
            ) : (
              <div className="space-y-3">
                {promotions.map(promo => {
                  const equipment = equipments.find(e => e.id === promo.equipmentId);
                  const doctor = doctors.find(d => d.id === promo.doctorId);
                  const estimatedRevenue = promo.estimatedCustomers * promo.pricePerCustomer;
                  
                  return (
                    <div
                      key={promo.id}
                      className="p-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg border border-orange-100"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-medium text-sm text-gray-800 flex items-center gap-2">
                            <Sparkles size={14} className="text-orange-500" />
                            {promo.name}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {promo.treatmentItem}
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div className="text-gray-600">
                          <span className="text-gray-400">日期：</span>
                          {formatDate(promo.date)} {getDayOfWeek(promo.date)}
                        </div>
                        <div className="text-gray-600">
                          <span className="text-gray-400">时间：</span>
                          {promo.startTime} - {promo.endTime}
                        </div>
                        <div className="text-gray-600">
                          <span className="text-gray-400">仪器：</span>
                          {equipment?.name}
                        </div>
                        <div className="text-gray-600">
                          <span className="text-gray-400">医生：</span>
                          {doctor?.name}
                        </div>
                        <div className="text-gray-600">
                          <span className="text-gray-400">折扣：</span>
                          {Math.round(promo.discountRate * 100)}%
                        </div>
                        <div className="text-gray-600">
                          <span className="text-gray-400">预计人数：</span>
                          {promo.estimatedCustomers}人
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-2 border-t border-orange-100 flex items-center justify-between">
                        <span className="text-xs text-gray-500">预估收入</span>
                        <div className="flex items-center gap-1 text-orange-600 font-semibold">
                          <DollarSign size={14} />
                          ¥{estimatedRevenue.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="text-sm text-blue-700 font-medium mb-1">
                💡 沙盘推演建议
              </div>
              <p className="text-xs text-blue-600">
                将团购活动放入沙盘后，请注意观察是否挤占高客单项目的时段。
                可在方案对比中评估活动对整体营收的影响。
              </p>
            </div>
          </div>
        )}
      </div>
      
      {/* 添加休假弹窗 */}
      {showAddLeave && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">添加医生休假</h3>
              <button onClick={() => setShowAddLeave(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">医生</label>
                <select
                  value={newLeave.doctorId || ''}
                  onChange={(e) => setNewLeave(prev => ({ ...prev, doctorId: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>{d.name} - {d.title}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
                <select
                  value={newLeave.type || 'leave'}
                  onChange={(e) => setNewLeave(prev => ({ ...prev, type: e.target.value as DoctorLeave['type'] }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="leave">休假</option>
                  <option value="meeting">会议</option>
                  <option value="training">培训</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                <input
                  type="date"
                  value={newLeave.date || ''}
                  onChange={(e) => setNewLeave(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                  <input
                    type="time"
                    value={newLeave.startTime || ''}
                    onChange={(e) => setNewLeave(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                  <input
                    type="time"
                    value={newLeave.endTime || ''}
                    onChange={(e) => setNewLeave(prev => ({ ...prev, endTime: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">原因</label>
                <input
                  type="text"
                  value={newLeave.reason || ''}
                  onChange={(e) => setNewLeave(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="请输入原因"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddLeave(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddLeave}
                className="px-4 py-2 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors"
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 添加保养弹窗 */}
      {showAddMaintenance && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">添加仪器保养</h3>
              <button onClick={() => setShowAddMaintenance(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">仪器</label>
                <select
                  value={newMaintenance.equipmentId || ''}
                  onChange={(e) => setNewMaintenance(prev => ({ ...prev, equipmentId: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {equipments.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.model})</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
                <select
                  value={newMaintenance.type || 'maintenance'}
                  onChange={(e) => setNewMaintenance(prev => ({ ...prev, type: e.target.value as EquipmentMaintenance['type'] }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="maintenance">常规保养</option>
                  <option value="calibration">能量校准</option>
                  <option value="cleaning">深度清洁</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                <input
                  type="date"
                  value={newMaintenance.date || ''}
                  onChange={(e) => setNewMaintenance(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                  <input
                    type="time"
                    value={newMaintenance.startTime || ''}
                    onChange={(e) => setNewMaintenance(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                  <input
                    type="time"
                    value={newMaintenance.endTime || ''}
                    onChange={(e) => setNewMaintenance(prev => ({ ...prev, endTime: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">前置缓冲(分钟)</label>
                  <input
                    type="number"
                    value={newMaintenance.bufferBefore || 0}
                    onChange={(e) => setNewMaintenance(prev => ({ ...prev, bufferBefore: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">后置缓冲(分钟)</label>
                  <input
                    type="number"
                    value={newMaintenance.bufferAfter || 0}
                    onChange={(e) => setNewMaintenance(prev => ({ ...prev, bufferAfter: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
                <input
                  type="text"
                  value={newMaintenance.description || ''}
                  onChange={(e) => setNewMaintenance(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="请输入保养描述"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddMaintenance(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddMaintenance}
                className="px-4 py-2 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors"
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 添加促销弹窗 */}
      {showAddPromotion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-[480px] max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">添加促销活动</h3>
              <button onClick={() => setShowAddPromotion(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">活动名称</label>
                <input
                  type="text"
                  value={newPromotion.name || ''}
                  onChange={(e) => setNewPromotion(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="如：周末光子嫩肤团购"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">治疗项目</label>
                <input
                  type="text"
                  value={newPromotion.treatmentItem || ''}
                  onChange={(e) => setNewPromotion(prev => ({ ...prev, treatmentItem: e.target.value }))}
                  placeholder="如：光子嫩肤团购"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">仪器</label>
                  <select
                    value={newPromotion.equipmentId || ''}
                    onChange={(e) => setNewPromotion(prev => ({ ...prev, equipmentId: e.target.value }))}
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
                    value={newPromotion.doctorId || ''}
                    onChange={(e) => setNewPromotion(prev => ({ ...prev, doctorId: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                <input
                  type="date"
                  value={newPromotion.date || ''}
                  onChange={(e) => setNewPromotion(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                  <input
                    type="time"
                    value={newPromotion.startTime || ''}
                    onChange={(e) => setNewPromotion(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                  <input
                    type="time"
                    value={newPromotion.endTime || ''}
                    onChange={(e) => setNewPromotion(prev => ({ ...prev, endTime: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">折扣率</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    value={newPromotion.discountRate || 0}
                    onChange={(e) => setNewPromotion(prev => ({ ...prev, discountRate: parseFloat(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">预计人数</label>
                  <input
                    type="number"
                    value={newPromotion.estimatedCustomers || 0}
                    onChange={(e) => setNewPromotion(prev => ({ ...prev, estimatedCustomers: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">客单价</label>
                  <input
                    type="number"
                    value={newPromotion.pricePerCustomer || 0}
                    onChange={(e) => setNewPromotion(prev => ({ ...prev, pricePerCustomer: parseFloat(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddPromotion(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddPromotion}
                className="px-4 py-2 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors"
              >
                添加活动
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RuleSettings;
