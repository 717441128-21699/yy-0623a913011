import React, { useState } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { doctors, equipments, treatmentRooms } from '../data/mockData';
import { formatDate, getDayOfWeek, getWeekDates, calculateTotalRevenue } from '../utils';
import { Download, ClipboardList, Printer, Calendar, CheckCircle } from 'lucide-react';

const ExportCenter: React.FC = () => {
  const { appointments, doctorLeaves, equipmentMaintenances, selectedDate } = useSchedule();
  
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [exportType, setExportType] = useState<'schedule' | 'handover'>('schedule');
  const [dateRange, setDateRange] = useState<'week' | 'day'>('week');
  const [exportSuccess, setExportSuccess] = useState(false);
  
  const weekDates = getWeekDates(selectedDate);
  const targetDates = dateRange === 'week' ? weekDates : [selectedDate];
  
  const filteredAppointments = appointments.filter(apt => 
    targetDates.includes(apt.date)
  );
  
  const totalRevenue = calculateTotalRevenue(filteredAppointments);
  
  const generateScheduleCSV = () => {
    const headers = ['日期', '星期', '时间', '顾客', '项目', '医生', '仪器', '治疗间', '时长(分钟)', '价格', '状态', '备注'];
    const rows: string[][] = [];
    
    filteredAppointments
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.startTime.localeCompare(b.startTime);
      })
      .forEach(apt => {
        const doctor = doctors.find(d => d.id === apt.doctorId);
        const equipment = equipments.find(e => e.id === apt.equipmentId);
        const room = treatmentRooms.find(r => r.id === apt.roomId);
        
        const statusMap: Record<string, string> = {
          confirmed: '已确认',
          scheduled: '待确认',
          completed: '已完成',
          cancelled: '已取消',
        };
        
        rows.push([
          apt.date,
          getDayOfWeek(apt.date),
          apt.startTime,
          apt.customerName,
          apt.treatmentItem,
          doctor?.name || '',
          equipment?.name || '',
          room?.name || '',
          apt.duration.toString(),
          apt.price.toString(),
          statusMap[apt.status] || apt.status,
          apt.notes || '',
        ]);
      });
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    return csvContent;
  };
  
  const generateHandoverCSV = () => {
    const headers = ['日期', '事项类型', '内容', '负责人', '时间', '状态', '备注'];
    const rows: string[][] = [];
    
    equipmentMaintenances
      .filter(m => targetDates.includes(m.date))
      .forEach(maint => {
        const equipment = equipments.find(e => e.id === maint.equipmentId);
        const typeMap: Record<string, string> = {
          maintenance: '仪器保养',
          calibration: '能量校准',
          cleaning: '深度清洁',
        };
        
        rows.push([
          maint.date,
          typeMap[maint.type] || '仪器维护',
          `${equipment?.name} - ${maint.description}`,
          '设备科',
          `${maint.startTime} - ${maint.endTime}`,
          '待执行',
          `前后各${maint.bufferBefore}分钟缓冲时间`,
        ]);
      });
    
    doctorLeaves
      .filter(l => targetDates.includes(l.date))
      .forEach(leave => {
        const doctor = doctors.find(d => d.id === leave.doctorId);
        const typeMap: Record<string, string> = {
          leave: '休假',
          meeting: '会议',
          training: '培训',
        };
        
        rows.push([
          leave.date,
          '人员安排',
          `${doctor?.name} - ${typeMap[leave.type] || leave.type}`,
          doctor?.name || '',
          `${leave.startTime} - ${leave.endTime}`,
          '已确认',
          leave.reason,
        ]);
      });
    
    const dateMap: Record<string, typeof rows> = {};
    filteredAppointments.forEach(apt => {
      if (!dateMap[apt.date]) {
        dateMap[apt.date] = [];
      }
    });
    
    targetDates.forEach(date => {
      const dayApts = filteredAppointments.filter(a => a.date === date);
      const dayRevenue = calculateTotalRevenue(dayApts);
      
      rows.push([
        date,
        '当日汇总',
        `预约${dayApts.length}单，预估营收¥${dayRevenue.toLocaleString()}`,
        '运营经理',
        '全天',
        '预计',
        '',
      ]);
    });
    
    rows.sort((a, b) => {
      if (a[0] !== b[0]) return a[0].localeCompare(b[0]);
      const typeOrder = { '人员安排': 0, '仪器维护': 1, '当日汇总': 2 };
      return (typeOrder[a[1] as keyof typeof typeOrder] || 99) - (typeOrder[b[1] as keyof typeof typeOrder] || 99);
    });
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    return csvContent;
  };
  
  const handleExport = () => {
    let content = '';
    let filename = '';
    
    if (exportType === 'schedule') {
      content = generateScheduleCSV();
      filename = `排班方案_${formatDate(targetDates[0])}${dateRange === 'week' ? '_周' : ''}.csv`;
    } else {
      content = generateHandoverCSV();
      filename = `交接清单_${formatDate(targetDates[0])}${dateRange === 'week' ? '_周' : ''}.csv`;
    }
    
    const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 2000);
  };
  
  const handlePrint = () => {
    window.print();
  };
  
  return (
    <div className="h-full flex flex-col bg-white">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">导出中心</h2>
        <p className="text-sm text-gray-500">导出排班方案和交接清单，用于会议讨论和部门交接</p>
      </div>
      
      {/* 导出设置 */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* 导出类型选择 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">导出类型</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setExportType('schedule')}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                exportType === 'schedule'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Calendar className={`mb-2 ${exportType === 'schedule' ? 'text-primary-500' : 'text-gray-400'}`} size={24} />
              <div className={`font-medium ${exportType === 'schedule' ? 'text-primary-700' : 'text-gray-700'}`}>
                排班方案
              </div>
              <div className="text-xs text-gray-500 mt-1">
                包含所有预约明细、医生、仪器、治疗间分配
              </div>
            </button>
            
            <button
              onClick={() => setExportType('handover')}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                exportType === 'handover'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <ClipboardList className={`mb-2 ${exportType === 'handover' ? 'text-primary-500' : 'text-gray-400'}`} size={24} />
              <div className={`font-medium ${exportType === 'handover' ? 'text-primary-700' : 'text-gray-700'}`}>
                交接清单
              </div>
              <div className="text-xs text-gray-500 mt-1">
                包含仪器保养、医生休假、当日汇总等交接事项
              </div>
            </button>
          </div>
        </div>
        
        {/* 时间范围 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">时间范围</label>
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setDateRange('day')}
              className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                dateRange === 'day'
                  ? 'bg-white shadow text-primary-600 font-medium'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              当日
            </button>
            <button
              onClick={() => setDateRange('week')}
              className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                dateRange === 'week'
                  ? 'bg-white shadow text-primary-600 font-medium'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              整周
            </button>
          </div>
        </div>
        
        {/* 导出格式 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">导出格式</label>
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setExportFormat('csv')}
              className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                exportFormat === 'csv'
                  ? 'bg-white shadow text-primary-600 font-medium'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              CSV 表格
            </button>
            <button
              onClick={() => setExportFormat('json')}
              className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                exportFormat === 'json'
                  ? 'bg-white shadow text-primary-600 font-medium'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              JSON 数据
            </button>
          </div>
        </div>
        
        {/* 预览摘要 */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="text-sm font-medium text-gray-700 mb-3">导出预览摘要</div>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-500">时间范围</span>
              <div className="font-medium text-gray-800">
                {dateRange === 'week' 
                  ? `${formatDate(weekDates[0])} - ${formatDate(weekDates[6])}`
                  : formatDate(selectedDate)
                }
              </div>
            </div>
            <div>
              <span className="text-gray-500">预约数量</span>
              <div className="font-medium text-gray-800">
                {filteredAppointments.length} 单
              </div>
            </div>
            <div>
              <span className="text-gray-500">预估营收</span>
              <div className="font-medium text-green-600">
                ¥{totalRevenue.toLocaleString()}
              </div>
            </div>
            <div>
              <span className="text-gray-500">涉及仪器</span>
              <div className="font-medium text-gray-800">
                {new Set(filteredAppointments.map(a => a.equipmentId)).size} 台
              </div>
            </div>
          </div>
          
          {exportType === 'handover' && (
            <div className="mt-3 pt-3 border-t border-gray-200 grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">医生休假</span>
                <div className="font-medium text-gray-800">
                  {doctorLeaves.filter(l => targetDates.includes(l.date)).length} 条
                </div>
              </div>
              <div>
                <span className="text-gray-500">仪器维护</span>
                <div className="font-medium text-gray-800">
                  {equipmentMaintenances.filter(m => targetDates.includes(m.date)).length} 条
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* 导出按钮 */}
        <button
          onClick={handleExport}
          disabled={filteredAppointments.length === 0}
          className={`w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
            filteredAppointments.length === 0
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-primary-500 hover:bg-primary-600 text-white'
          }`}
        >
          {exportSuccess ? (
            <>
              <CheckCircle size={18} />
              导出成功
            </>
          ) : (
            <>
              <Download size={18} />
              导出 {exportType === 'schedule' ? '排班方案' : '交接清单'}
            </>
          )}
        </button>
        
        {/* 打印按钮 */}
        <button
          onClick={handlePrint}
          className="w-full mt-3 py-3 rounded-lg font-medium flex items-center justify-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <Printer size={18} />
          打印预览
        </button>
      </div>
      
      {/* 底部提示 */}
      <div className="p-3 bg-gray-50 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          💡 提示：导出的 CSV 文件可直接用 Excel 打开，建议在每周例会前导出排班方案供讨论。
        </div>
      </div>
    </div>
  );
};

export default ExportCenter;
