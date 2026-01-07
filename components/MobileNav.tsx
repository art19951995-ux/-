
import React from 'react';
import { ViewType } from '../types';

interface MobileNavProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
}

const MobileNav: React.FC<MobileNavProps> = ({ currentView, setView }) => {
  const menuItems = [
    { id: 'dashboard', label: '홈', icon: '📊' },
    { id: 'members', label: '회원', icon: '👥' },
    { id: 'scores', label: '점수', icon: '🎯' },
    { id: 'dues', label: '회비', icon: '💰' },
    { id: 'coupons', label: '쿠폰', icon: '🎟️' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around py-3 px-2 z-50">
      {menuItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setView(item.id as ViewType)}
          className={`flex flex-col items-center gap-1 flex-1 transition-colors ${
            currentView === item.id ? 'text-amber-500' : 'text-slate-400'
          }`}
        >
          <span className="text-xl">{item.icon}</span>
          <span className="text-[10px] font-bold">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default MobileNav;
