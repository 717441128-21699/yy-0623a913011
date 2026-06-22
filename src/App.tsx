import React, { useState } from 'react';
import { ScheduleProvider, useSchedule } from './context/ScheduleContext';
import SandboxView from './components/sandbox/SandboxView';
import AppointmentList from './components/AppointmentList';
import RuleSettings from './components/RuleSettings';
import PlanComparison from './components/PlanComparison';
import ExportCenter from './components/ExportCenter';
import { 
  LayoutGrid, 
  ListTodo, 
  Settings, 
  BarChart3, 
  Download,
  Menu,
  X,
  Sparkles,
  HelpCircle,
  RotateCcw
} from 'lucide-react';

type WindowType = 'sandbox' | 'appointmentList' | 'ruleSettings' | 'planComparison' | 'exportCenter';

const AppContent: React.FC = () => {
  const { windows, toggleWindow, resetToInitial } = useSchedule();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  
  const menuItems: { id: WindowType; label: string; icon: React.ReactNode }[] = [
    { id: 'sandbox', label: '沙盘视图', icon: <LayoutGrid size={20} /> },
    { id: 'appointmentList', label: '预约列表', icon: <ListTodo size={20} /> },
    { id: 'ruleSettings', label: '规则设置', icon: <Settings size={20} /> },
    { id: 'planComparison', label: '方案对比', icon: <BarChart3 size={20} /> },
    { id: 'exportCenter', label: '导出中心', icon: <Download size={20} /> },
  ];
  
  const getPanelComponent = (id: WindowType) => {
    switch (id) {
      case 'sandbox': return <SandboxView />;
      case 'appointmentList': return <AppointmentList />;
      case 'ruleSettings': return <RuleSettings />;
      case 'planComparison': return <PlanComparison />;
      case 'exportCenter': return <ExportCenter />;
    }
  };
  
  const getPanelTitle = (id: WindowType) => {
    const item = menuItems.find(m => m.id === id);
    return item?.label || '';
  };
  
  const openWindows = menuItems.filter(item => windows[item.id]);
  const hasOpenWindow = openWindows.length > 0;
  
  const handleReset = () => {
    if (confirm('确定要重置所有数据到初始状态吗？')) {
      resetToInitial();
    }
  };
  
  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* 顶部标题栏 */}
      <header className="h-14 bg-gradient-to-r from-slate-800 to-slate-900 text-white flex items-center px-4 shadow-lg flex-shrink-0">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors mr-2"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-lg flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold">光电仪器排班沙盘</h1>
            <p className="text-[10px] text-slate-400">医美机构运营决策系统</p>
          </div>
        </div>
        
        <div className="flex-1" />
        
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <RotateCcw size={16} />
          重置
        </button>
        
        <button
          onClick={() => setShowHelp(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <HelpCircle size={16} />
          帮助
        </button>
      </header>
      
      {/* 主体内容 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧导航 */}
        {sidebarOpen && (
          <aside className="w-56 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
            <div className="p-3 border-b border-gray-100">
              <p className="text-xs text-gray-400 font-medium">功能窗口</p>
            </div>
            
            <nav className="flex-1 p-2 overflow-y-auto">
              {menuItems.map(item => {
                const isActive = windows[item.id];
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleWindow(item.id)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all mb-1
                      ${isActive 
                        ? 'bg-primary-50 text-primary-700 font-medium' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                      }
                    `}
                  >
                    <div className={isActive ? 'text-primary-500' : 'text-gray-400'}>
                      {item.icon}
                    </div>
                    <span className="text-sm">{item.label}</span>
                    {isActive && (
                      <div className="ml-auto w-2 h-2 bg-primary-500 rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>
            
            {/* 底部信息 */}
            <div className="p-3 border-t border-gray-100 bg-gray-50">
              <div className="text-xs text-gray-400">
                <p>💡 点击左侧菜单切换窗口</p>
                <p className="mt-1">可同时打开多个窗口对比</p>
              </div>
            </div>
          </aside>
        )}
        
        {/* 主内容区 - 多面板布局 */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {!hasOpenWindow ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <LayoutGrid size={48} className="text-blue-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">欢迎使用排班沙盘</h2>
                <p className="text-gray-500 mb-6 max-w-md">
                  在每周例会前，将预约清单、医生休假、仪器保养等信息放入沙盘推演，
                  提前发现排程冲突和资源瓶颈，优化排班方案。
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => toggleWindow('sandbox')}
                    className="px-5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors shadow-md shadow-primary-500/20"
                  >
                    打开沙盘视图
                  </button>
                  <button
                    onClick={() => toggleWindow('appointmentList')}
                    className="px-5 py-2.5 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-medium border border-gray-200 transition-colors"
                  >
                    导入预约清单
                  </button>
                </div>
                
                <div className="mt-12 grid grid-cols-5 gap-4 max-w-2xl mx-auto">
                  {[
                    { icon: '📊', title: '沙盘推演', desc: '可视化排程棋盘' },
                    { icon: '📋', title: '预约管理', desc: '导入清单' },
                    { icon: '⚙️', title: '规则设置', desc: '休假保养' },
                    { icon: '📈', title: '方案对比', desc: '收入预估' },
                    { icon: '📤', title: '导出中心', desc: '交接清单' },
                  ].map((item, idx) => (
                    <div key={idx} className="text-center">
                      <div className="text-3xl mb-2">{item.icon}</div>
                      <div className="text-sm font-medium text-gray-700">{item.title}</div>
                      <div className="text-xs text-gray-400">{item.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className={`flex-1 flex gap-3 p-3 overflow-hidden ${
              openWindows.length === 1 ? '' : 
              openWindows.length === 2 ? '' : 
              'flex-wrap content-start'
            }`}>
              {openWindows.map(window => (
                <div
                  key={window.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden"
                  style={{
                    flex: openWindows.length <= 2 ? '1' : '0 0 calc(50% - 6px)',
                    minWidth: openWindows.length > 2 ? 'calc(50% - 6px)' : '300px',
                    minHeight: openWindows.length > 2 ? 'calc(50% - 6px)' : 'auto',
                  }}
                >
                  {/* 面板标题栏 */}
                  <div className="h-10 px-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 flex-shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400">
                        {menuItems.find(m => m.id === window.id)?.icon}
                      </span>
                      <span className="text-sm font-medium text-gray-700">
                        {getPanelTitle(window.id)}
                      </span>
                    </div>
                    <button
                      onClick={() => toggleWindow(window.id)}
                      className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  
                  {/* 面板内容 */}
                  <div className="flex-1 overflow-hidden">
                    {getPanelComponent(window.id)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
      
      {/* 帮助弹窗 */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-[500px] max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">使用帮助</h3>
              <button
                onClick={() => setShowHelp(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4 text-sm text-gray-600">
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">🎯 什么是排班沙盘？</h4>
                <p>
                  排班沙盘是医美机构运营经理在每周例会上做方案推演的工具。
                  它的价值不在日常点单，而是在排班前把风险看清楚。
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">📋 核心功能</h4>
                <ul className="space-y-1.5 ml-4 list-disc">
                  <li><strong>导入预约清单</strong>：批量导入本周预约，快速搭建基础排程</li>
                  <li><strong>拖动调整时段</strong>：拖拽预约卡片，灵活调整时间和资源</li>
                  <li><strong>设置医生休假</strong>：标记医生休假/会议/培训时段</li>
                  <li><strong>标记仪器保养</strong>：仪器保养/校准时段自动置灰，预留缓冲时间</li>
                  <li><strong>模拟促销活动</strong>：将团购活动放入沙盘，观察对高客单的影响</li>
                  <li><strong>计算空闲率</strong>：实时统计资源利用率，发现闲置时段</li>
                  <li><strong>提示高峰拥堵</strong>：自动识别高峰时段，预警排程冲突</li>
                  <li><strong>输出排班方案</strong>：导出完整排班表，供会议讨论</li>
                  <li><strong>生成交接清单</strong>：汇总休假、保养等事项，方便部门交接</li>
                  <li><strong>对比收入预估</strong>：多方案对比，评估调整对营收的影响</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">💡 使用场景</h4>
                <ul className="space-y-1.5 ml-4 list-disc">
                  <li>周末光子嫩肤团购是否挤占皮秒等高客单项目时段</li>
                  <li>某台仪器下午要做能量校准，需要重新安排相关预约</li>
                  <li>医生临时休假，需要快速重新分配病人</li>
                  <li>新增治疗间，评估可以增加多少营收</li>
                </ul>
              </div>
              
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-blue-700 text-sm">
                  🚀 建议：先保存当前方案作为基线，调整后再保存新方案，
                  在"方案对比"中查看调整前后的收入差异。
                </p>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setShowHelp(false)}
                className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ScheduleProvider>
      <AppContent />
    </ScheduleProvider>
  );
};

export default App;
