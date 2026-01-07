
import React from 'react';
import { ViewType } from '../types';

interface SidebarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  isAdmin: boolean;
  onLogout: () => void;
  onLoginClick: () => void;
  onPasswordChangeClick?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  setView, 
  isAdmin, 
  onLogout, 
  onLoginClick,
  onPasswordChangeClick 
}) => {
  const menuItems = [
    { id: 'dashboard', label: '대시보드', icon: '📊' },
    { id: 'members', label: '회원 관리', icon: '👥' },
    { id: 'scores', label: '점수 기록', icon: '🎯' },
    { id: 'dues', label: '회비 관리', icon: '💰' },
    { id: 'coupons', label: '쿠폰 관리', icon: '🎟️' },
    { id: 'announcements', label: '공지사항', icon: '📢' },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-white flex-shrink-0 hidden md:flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-amber-500 flex items-center gap-2">
          <span>😊</span> 스마일 볼링마스터
        </h1>
        <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">Bowling Manager Pro</p>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as ViewType)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              currentView === item.id 
                ? 'bg-amber-500 text-white shadow-lg' 
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800 space-y-4">
        {isAdmin ? (
          <div className="px-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold shadow-lg">
                  AD
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white leading-tight">마스터 관리자</span>
                  <span className="text-[10px] text-amber-400 font-black uppercase tracking-wider">Authenticated</span>
                </div>
              </div>
              <button 
                onClick={onPasswordChangeClick}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 transition-colors"
                title="비밀번호 변경"
              >
                ⚙️
              </button>
            </div>
            <button 
              onClick={onLogout}
              className="w-full py-2 bg-slate-800 hover:bg-red-900/40 text-red-400 text-xs font-bold rounded-lg border border-red-900/20 transition-all"
            >
              로그아웃 (나가기)
            </button>
          </div>
        ) : (
          <button 
            onClick={onLoginClick}
            className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-all border border-slate-700"
          >
            <span>🔐</span> 관리자 로그인
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
