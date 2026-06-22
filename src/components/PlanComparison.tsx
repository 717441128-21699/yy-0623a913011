import React, { useState, useMemo } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import type { SchedulePlan } from '../types';
import { calculateTotalRevenue, formatDate, getWeekDates } from '../utils';
import { ArrowLeftRight, Save, TrendingUp, TrendingDown, Minus, FileText, Play } from 'lucide-react';

const PlanComparison: React.FC = () => {
  const {
    appointments,
    savedPlans,
    baselinePlan,
    setBaselinePlan,
    saveCurrentPlan,
    loadPlan,
  } = useSchedule();
  
  const [planName, setPlanName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  
  const currentRevenue = useMemo(() => calculateTotalRevenue(appointments), [appointments]);
  const currentAppointmentCount = appointments.length;
  
  const weekDates = getWeekDates();
  const currentDailyStats = useMemo(() => {
    return weekDates.map(date => {
      const dayApts = appointments.filter(a => a.date === date);
      return {
        date,
        count: dayApts.length,
        revenue: calculateTotalRevenue(dayApts),
      };
    });
  }, [appointments, weekDates]);
  
  const handleSavePlan = () => {
    if (!planName.trim()) {
      alert('请输入方案名称');
      return;
    }
    saveCurrentPlan(planName);
    setPlanName('');
    setShowNameInput(false);
  };
  
  const handleSetBaseline = (plan: SchedulePlan | null) => {
    setBaselinePlan(plan);
  };
  
  const handleLoadPlan = (plan: SchedulePlan) => {
    if (confirm('确定要加载此方案吗？当前未保存的更改将丢失。')) {
      loadPlan(plan);
    }
  };
  
  const calculatePlanStats = (plan: SchedulePlan) => {
    const revenue = calculateTotalRevenue(plan.appointments);
    const count = plan.appointments.length;
    const promotionCount = plan.appointments.filter(a => a.isPromotion).length;
    const highValueCount = plan.appointments.filter(a => a.price >= 5000).length;
    
    return { revenue, count, promotionCount, highValueCount };
  };
  
  const getComparison = (current: number, baseline: number | undefined) => {
    if (baseline === undefined || baseline === 0) {
      return { value: 0, percent: 0, trend: 'neutral' as const };
    }
    const diff = current - baseline;
    const percent = Math.round((diff / baseline) * 100);
    return {
      value: diff,
      percent,
      trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral' as const,
    };
  };
  
  const baselineStats = baselinePlan ? calculatePlanStats(baselinePlan) : null;
  
  const revenueComparison = getComparison(currentRevenue, baselineStats?.revenue);
  const countComparison = getComparison(currentAppointmentCount, baselineStats?.count);
  
  return (
    <div className="h-full flex flex-col bg-white">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800">方案对比</h2>
          <div className="flex items-center gap-2">
            {!showNameInput ? (
              <button
                onClick={() => setShowNameInput(true)}
                className="px-3 py-1.5 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md flex items-center gap-1.5 transition-colors"
              >
                <Save size={14} />
                保存当前
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="方案名称"
                  className="px-2 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 w-32"
                  autoFocus
                />
                <button
                  onClick={handleSavePlan}
                  className="px-3 py-1.5 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-md transition-colors"
                >
                  确认
                </button>
                <button
                  onClick={() => setShowNameInput(false)}
                  className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        </div>
        
        <p className="text-sm text-gray-500">
          保存多个排班方案，对比调整前后的收入预估和资源利用情况
        </p>
      </div>
      
      {/* 对比概览 */}
      <div className="p-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <ArrowLeftRight size={16} className="text-gray-500" />
          <span className="text-sm font-medium text-gray-700">
            当前方案 {baselinePlan ? `vs ${baselinePlan.name}` : '(未设置基线)'}
          </span>
          {baselinePlan && (
            <button
              onClick={() => handleSetBaseline(null)}
              className="text-xs text-gray-400 hover:text-gray-600 ml-auto"
            >
              清除基线
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-xs text-gray-500 mb-1">预估总收入</div>
            <div className="flex items-end gap-2">
              <span className="text-xl font-bold text-gray-800">
                ¥{currentRevenue.toLocaleString()}
              </span>
              {baselineStats && (
                <div className={`flex items-center gap-0.5 text-sm ${
                  revenueComparison.trend === 'up' ? 'text-green-600' :
                  revenueComparison.trend === 'down' ? 'text-red-600' : 'text-gray-400'
                }`}>
                  {revenueComparison.trend === 'up' && <TrendingUp size={14} />}
                  {revenueComparison.trend === 'down' && <TrendingDown size={14} />}
                  {revenueComparison.trend === 'neutral' && <Minus size={14} />}
                  <span>
                    {revenueComparison.value >= 0 ? '+' : ''}{revenueComparison.percent}%
                  </span>
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-xs text-gray-500 mb-1">预约总数</div>
            <div className="flex items-end gap-2">
              <span className="text-xl font-bold text-gray-800">
                {currentAppointmentCount} 单
              </span>
              {baselineStats && (
                <div className={`flex items-center gap-0.5 text-sm ${
                  countComparison.trend === 'up' ? 'text-green-600' :
                  countComparison.trend === 'down' ? 'text-red-600' : 'text-gray-400'
                }`}>
                  {countComparison.trend === 'up' && <TrendingUp size={14} />}
                  {countComparison.trend === 'down' && <TrendingDown size={14} />}
                  {countComparison.trend === 'neutral' && <Minus size={14} />}
                  <span>
                    {countComparison.value >= 0 ? '+' : ''}{countComparison.value}单
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* 每日收入对比图 */}
        {baselinePlan && (
          <div className="mt-4">
          <div className="text-xs text-gray-500 mb-2">每日收入对比</div>
            <div className="bg-white rounded-lg p-3 border border-gray-100">
              <div className="flex items-end justify-between h-24 gap-1">
                {currentDailyStats.map((day) => {
                  const baselineDay = baselinePlan?.appointments.filter(a => a.date === day.date);
                  const baselineRevenue = calculateTotalRevenue(baselineDay);
                  
                  const maxRevenue = Math.max(day.revenue, baselineRevenue, 1);
                  const currentHeight = (day.revenue / maxRevenue) * 100;
                  const baselineHeight = (baselineRevenue / maxRevenue) * 100;
                  
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full flex items-end justify-center gap-1 h-20">
                        <div
                          className="w-3 bg-primary-500 rounded-t transition-all"
                          style={{ height: `${currentHeight}%` }}
                          title={`当前: ¥${day.revenue}`}
                        />
                        <div
                          className="w-3 bg-gray-300 rounded-t transition-all"
                          style={{ height: `${baselineHeight}%` }}
                          title={`基线: ¥${baselineRevenue}`}
                        />
                      </div>
                      <span className="text-[10px] text-gray-400">
                        {formatDate(day.date).slice(0, -1)}
                      </span>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex items-center justify-center gap-4 mt-2 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-primary-500 rounded-sm" />
                  <span className="text-gray-500">当前</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gray-300 rounded-sm" />
                  <span className="text-gray-500">基线</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* 已保存方案列表 */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">已保存方案</span>
          <span className="text-xs text-gray-400">{savedPlans.length} 个</span>
        </div>
        
        {savedPlans.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FileText size={40} className="mx-auto mb-2 opacity-50" />
            <p>暂无保存的方案</p>
            <p className="text-xs mt-1">点击上方"保存当前"创建方案</p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedPlans.map(plan => {
              const stats = calculatePlanStats(plan);
              const isBaseline = baselinePlan?.id === plan.id;
              
              return (
                <div
                  key={plan.id}
                  className={`p-3 rounded-lg border transition-colors cursor-pointer hover:border-primary-300 ${
                    isBaseline ? 'border-primary-500 bg-primary-50' : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium text-sm text-gray-800 flex items-center gap-2">
                        {plan.name}
                        {isBaseline && (
                          <span className="px-1.5 py-0.5 text-xs bg-primary-500 text-white rounded">
                            基线
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        保存于 {new Date(plan.createdAt).toLocaleString()}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {!isBaseline && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetBaseline(plan);
                          }}
                          className="p-1.5 text-gray-400 hover:text-primary-500 hover:bg-primary-50 rounded transition-colors"
                          title="设为基线"
                        >
                          <ArrowLeftRight size={14} />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLoadPlan(plan);
                        }}
                        className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded transition-colors"
                        title="加载方案"
                      >
                        <Play size={14} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                    <div>
                      <span className="text-gray-400">收入</span>
                      <div className="font-medium text-gray-700">
                        ¥{stats.revenue.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-400">预约数</span>
                      <div className="font-medium text-gray-700">
                        {stats.count} 单
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-400">高客单</span>
                      <div className="font-medium text-gray-700">
                        {stats.highValueCount} 单
                      </div>
                    </div>
                  </div>
                  
                  {isBaseline && (
                    <div className="mt-2 pt-2 border-t border-primary-200">
                      <div className="text-xs text-primary-600">
                        📊 作为基线方案用于对比
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* 底部提示 */}
      <div className="p-3 bg-blue-50 border-t border-blue-100">
        <div className="text-xs text-blue-600">
          💡 提示：先保存调整前的方案作为基线，调整后再保存新方案，即可对比收入变化。
          周末促销活动可能会影响高客单项目的排期，请注意观察整体收益平衡。
        </div>
      </div>
    </div>
  );
};

export default PlanComparison;
