import type { Doctor, Equipment, TreatmentRoom, Appointment, DoctorLeave, EquipmentMaintenance, Promotion } from '../types';

export const doctors: Doctor[] = [
  { id: 'doc1', name: '王医生', title: '主任医师', specialties: ['皮秒激光', '光子嫩肤'], color: '#ef4444' },
  { id: 'doc2', name: '李医生', title: '副主任医师', specialties: ['热玛吉', '超声炮'], color: '#f97316' },
  { id: 'doc3', name: '张医生', title: '主治医师', specialties: ['水光针', '玻尿酸'], color: '#22c55e' },
  { id: 'doc4', name: '刘医生', title: '主治医师', specialties: ['皮秒激光', '光子嫩肤'], color: '#3b82f6' },
  { id: 'doc5', name: '陈医生', title: '副主任医师', specialties: ['热玛吉', '线雕'], color: '#8b5cf6' },
];

export const equipments: Equipment[] = [
  { id: 'eq1', name: '皮秒激光 A', type: '皮秒激光', model: 'PicoWay', color: '#ef4444', status: 'normal' },
  { id: 'eq2', name: '皮秒激光 B', type: '皮秒激光', model: 'PicoSure', color: '#f97316', status: 'normal' },
  { id: 'eq3', name: '光子嫩肤 A', type: '光子嫩肤', model: 'M22', color: '#22c55e', status: 'normal' },
  { id: 'eq4', name: '光子嫩肤 B', type: '光子嫩肤', model: 'BBL', color: '#3b82f6', status: 'normal' },
  { id: 'eq5', name: '热玛吉', type: '热玛吉', model: 'FLX', color: '#8b5cf6', status: 'normal' },
  { id: 'eq6', name: '超声炮', type: '超声炮', model: '半岛', color: '#ec4899', status: 'normal' },
];

export const treatmentRooms: TreatmentRoom[] = [
  { id: 'room1', name: '治疗间 1', type: '激光治疗室', equipmentIds: ['eq1', 'eq3'], color: '#fee2e2' },
  { id: 'room2', name: '治疗间 2', type: '激光治疗室', equipmentIds: ['eq2', 'eq4'], color: '#ffedd5' },
  { id: 'room3', name: '治疗间 3', type: '射频治疗室', equipmentIds: ['eq5', 'eq6'], color: '#dcfce7' },
  { id: 'room4', name: '治疗间 4', type: '注射治疗室', equipmentIds: [], color: '#dbeafe' },
];

const getDate = (dayOffset: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - date.getDay() + dayOffset);
  return date.toISOString().split('T')[0];
};

export const initialAppointments: Appointment[] = [
  { id: 'apt1', customerName: '张女士', treatmentItem: '皮秒激光-祛斑', equipmentId: 'eq1', doctorId: 'doc1', roomId: 'room1', date: getDate(1), startTime: '09:00', duration: 60, price: 3800, status: 'confirmed' },
  { id: 'apt2', customerName: '李女士', treatmentItem: '光子嫩肤-全面部', equipmentId: 'eq3', doctorId: 'doc1', roomId: 'room1', date: getDate(1), startTime: '10:30', duration: 45, price: 1280, status: 'confirmed' },
  { id: 'apt3', customerName: '王先生', treatmentItem: '热玛吉-面部', equipmentId: 'eq5', doctorId: 'doc2', roomId: 'room3', date: getDate(1), startTime: '09:00', duration: 120, price: 19800, status: 'confirmed' },
  { id: 'apt4', customerName: '赵女士', treatmentItem: '超声炮-全面部', equipmentId: 'eq6', doctorId: 'doc2', roomId: 'room3', date: getDate(1), startTime: '14:00', duration: 90, price: 12800, status: 'scheduled' },
  { id: 'apt5', customerName: '孙女士', treatmentItem: '皮秒激光-洗纹身', equipmentId: 'eq2', doctorId: 'doc4', roomId: 'room2', date: getDate(1), startTime: '14:30', duration: 60, price: 2800, status: 'scheduled' },
  { id: 'apt6', customerName: '周女士', treatmentItem: '水光针', equipmentId: 'eq3', doctorId: 'doc3', roomId: 'room4', date: getDate(1), startTime: '15:30', duration: 30, price: 980, status: 'scheduled' },
  
  { id: 'apt7', customerName: '吴女士', treatmentItem: '光子嫩肤-全面部', equipmentId: 'eq3', doctorId: 'doc1', roomId: 'room1', date: getDate(2), startTime: '09:00', duration: 45, price: 1280, status: 'confirmed' },
  { id: 'apt8', customerName: '郑女士', treatmentItem: '皮秒激光-祛斑', equipmentId: 'eq1', doctorId: 'doc1', roomId: 'room1', date: getDate(2), startTime: '10:30', duration: 60, price: 3800, status: 'scheduled' },
  { id: 'apt9', customerName: '冯女士', treatmentItem: '热玛吉-眼部', equipmentId: 'eq5', doctorId: 'doc2', roomId: 'room3', date: getDate(2), startTime: '09:00', duration: 60, price: 9800, status: 'confirmed' },
  { id: 'apt10', customerName: '陈女士', treatmentItem: '光子嫩肤-痤疮', equipmentId: 'eq4', doctorId: 'doc4', roomId: 'room2', date: getDate(2), startTime: '14:00', duration: 45, price: 1580, status: 'scheduled' },
  { id: 'apt11', customerName: '褚先生', treatmentItem: '皮秒激光-脱毛', equipmentId: 'eq2', doctorId: 'doc4', roomId: 'room2', date: getDate(2), startTime: '15:30', duration: 30, price: 680, status: 'scheduled' },
  { id: 'apt12', customerName: '卫女士', treatmentItem: '玻尿酸填充', equipmentId: 'eq3', doctorId: 'doc3', roomId: 'room4', date: getDate(2), startTime: '10:00', duration: 45, price: 5800, status: 'confirmed' },
  
  { id: 'apt13', customerName: '蒋女士', treatmentItem: '超声炮-下颌缘', equipmentId: 'eq6', doctorId: 'doc2', roomId: 'room3', date: getDate(3), startTime: '09:30', duration: 60, price: 6800, status: 'scheduled' },
  { id: 'apt14', customerName: '沈女士', treatmentItem: '皮秒激光-祛斑', equipmentId: 'eq1', doctorId: 'doc1', roomId: 'room1', date: getDate(3), startTime: '09:00', duration: 60, price: 3800, status: 'confirmed' },
  { id: 'apt15', customerName: '韩女士', treatmentItem: '光子嫩肤-全面部', equipmentId: 'eq3', doctorId: 'doc1', roomId: 'room1', date: getDate(3), startTime: '14:00', duration: 45, price: 1280, status: 'scheduled' },
  { id: 'apt16', customerName: '杨女士', treatmentItem: '热玛吉-颈部', equipmentId: 'eq5', doctorId: 'doc5', roomId: 'room3', date: getDate(3), startTime: '14:00', duration: 90, price: 15800, status: 'confirmed' },
  
  { id: 'apt17', customerName: '朱女士', treatmentItem: '皮秒激光-祛斑', equipmentId: 'eq2', doctorId: 'doc4', roomId: 'room2', date: getDate(4), startTime: '09:00', duration: 60, price: 3800, status: 'scheduled' },
  { id: 'apt18', customerName: '秦女士', treatmentItem: '光子嫩肤-全面部', equipmentId: 'eq4', doctorId: 'doc4', roomId: 'room2', date: getDate(4), startTime: '10:30', duration: 45, price: 1280, status: 'scheduled' },
  { id: 'apt19', customerName: '尤女士', treatmentItem: '热玛吉-面部+颈部', equipmentId: 'eq5', doctorId: 'doc2', roomId: 'room3', date: getDate(4), startTime: '09:00', duration: 150, price: 29800, status: 'confirmed' },
  { id: 'apt20', customerName: '许女士', treatmentItem: '线雕-全面部', equipmentId: 'eq3', doctorId: 'doc5', roomId: 'room4', date: getDate(4), startTime: '14:00', duration: 120, price: 19800, status: 'confirmed' },
  
  { id: 'apt21', customerName: '何女士', treatmentItem: '光子嫩肤团购', equipmentId: 'eq3', doctorId: 'doc1', roomId: 'room1', date: getDate(6), startTime: '09:00', duration: 45, price: 680, status: 'scheduled', isPromotion: true, promotionName: '周末光子嫩肤团购' },
  { id: 'apt22', customerName: '吕女士', treatmentItem: '光子嫩肤团购', equipmentId: 'eq3', doctorId: 'doc1', roomId: 'room1', date: getDate(6), startTime: '10:00', duration: 45, price: 680, status: 'scheduled', isPromotion: true, promotionName: '周末光子嫩肤团购' },
  { id: 'apt23', customerName: '施女士', treatmentItem: '光子嫩肤团购', equipmentId: 'eq4', doctorId: 'doc4', roomId: 'room2', date: getDate(6), startTime: '09:00', duration: 45, price: 680, status: 'scheduled', isPromotion: true, promotionName: '周末光子嫩肤团购' },
  { id: 'apt24', customerName: '张女士', treatmentItem: '光子嫩肤团购', equipmentId: 'eq4', doctorId: 'doc4', roomId: 'room2', date: getDate(6), startTime: '10:00', duration: 45, price: 680, status: 'scheduled', isPromotion: true, promotionName: '周末光子嫩肤团购' },
  { id: 'apt25', customerName: '孔女士', treatmentItem: '光子嫩肤团购', equipmentId: 'eq3', doctorId: 'doc1', roomId: 'room1', date: getDate(6), startTime: '11:00', duration: 45, price: 680, status: 'scheduled', isPromotion: true, promotionName: '周末光子嫩肤团购' },
  { id: 'apt26', customerName: '曹女士', treatmentItem: '光子嫩肤团购', equipmentId: 'eq4', doctorId: 'doc4', roomId: 'room2', date: getDate(6), startTime: '11:00', duration: 45, price: 680, status: 'scheduled', isPromotion: true, promotionName: '周末光子嫩肤团购' },
  { id: 'apt27', customerName: '严女士', treatmentItem: '光子嫩肤团购', equipmentId: 'eq3', doctorId: 'doc1', roomId: 'room1', date: getDate(6), startTime: '14:00', duration: 45, price: 680, status: 'scheduled', isPromotion: true, promotionName: '周末光子嫩肤团购' },
  { id: 'apt28', customerName: '华女士', treatmentItem: '光子嫩肤团购', equipmentId: 'eq4', doctorId: 'doc4', roomId: 'room2', date: getDate(6), startTime: '14:00', duration: 45, price: 680, status: 'scheduled', isPromotion: true, promotionName: '周末光子嫩肤团购' },
  { id: 'apt29', customerName: '金女士', treatmentItem: '皮秒激光-祛斑', equipmentId: 'eq1', doctorId: 'doc1', roomId: 'room1', date: getDate(6), startTime: '15:00', duration: 60, price: 3800, status: 'confirmed' },
  { id: 'apt30', customerName: '魏女士', treatmentItem: '热玛吉-面部', equipmentId: 'eq5', doctorId: 'doc2', roomId: 'room3', date: getDate(6), startTime: '09:00', duration: 120, price: 19800, status: 'confirmed' },
];

export const initialDoctorLeaves: DoctorLeave[] = [
  { id: 'leave1', doctorId: 'doc3', date: getDate(3), startTime: '13:00', endTime: '18:00', reason: '外出参会', type: 'meeting' },
  { id: 'leave2', doctorId: 'doc5', date: getDate(2), startTime: '09:00', endTime: '12:00', reason: '培训学习', type: 'training' },
];

export const initialEquipmentMaintenances: EquipmentMaintenance[] = [
  { id: 'maint1', equipmentId: 'eq2', date: getDate(2), startTime: '13:00', endTime: '14:30', type: 'calibration', description: '能量校准', bufferBefore: 15, bufferAfter: 15 },
  { id: 'maint2', equipmentId: 'eq5', date: getDate(5), startTime: '10:00', endTime: '12:00', type: 'maintenance', description: '常规保养', bufferBefore: 10, bufferAfter: 10 },
];

export const initialPromotions: Promotion[] = [
  { id: 'promo1', name: '周末光子嫩肤团购', date: getDate(6), startTime: '09:00', endTime: '17:00', treatmentItem: '光子嫩肤团购', equipmentId: 'eq3', doctorId: 'doc1', roomId: 'room1', discountRate: 0.53, estimatedCustomers: 20, pricePerCustomer: 680 },
];

export const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export const timeSlots: string[] = [];
for (let h = 9; h < 18; h++) {
  const hourStr = h.toString().padStart(2, '0');
  timeSlots.push(hourStr + ':00');
  timeSlots.push(hourStr + ':30');
}
timeSlots.push('18:00');

export const WORK_START = '09:00';
export const WORK_END = '18:00';
