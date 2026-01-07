
import React, { useState } from 'react';
import { Member } from '../types';

interface DuesManagerProps {
  members: Member[];
  onToggleDues: (memberId: string, monthKey: string) => void;
  isAdmin: boolean;
}

const DuesManager: React.FC<DuesManagerProps> = ({ members, onToggleDues, isAdmin }) => {
  const currentYear = new Date().getFullYear();
  const months = Array.from({ length: 12 }, (_, i) => {
    const month = (i + 1).toString().padStart(2, '0');
    return `${currentYear}-${month}`;
  });

  const monthLabels = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{currentYear}년 회비 납부 현황</h2>
          <p className="text-slate-500">
            멤버별 1년 치 정기 회비 납부 상태를 확인합니다. 
            {isAdmin ? ' 아이콘을 클릭하여 상태를 전환하세요.' : ' 납부 문의는 마스터 관리자에게 문의하세요.'}
          </p>
        </div>
      </header>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                <th className="px-6 py-4 sticky left-0 bg-slate-50 z-10 w-32 border-r border-slate-200">이름</th>
                {monthLabels.map((label, idx) => (
                  <th key={idx} className="px-3 py-4 text-center">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={13} className="px-6 py-20 text-center text-slate-400">조회할 회원이 없습니다.</td>
                </tr>
              ) : (
                members.map(member => (
                  <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-100">
                      {member.name}
                    </td>
                    {months.map(monthKey => {
                      const isPaid = member.duesPaidMonths.includes(monthKey);
                      return (
                        <td key={monthKey} className="px-1 py-4 text-center">
                          <button 
                            disabled={!isAdmin}
                            onClick={() => onToggleDues(member.id, monthKey)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                              isPaid 
                                ? 'bg-green-100 text-green-600' 
                                : 'bg-slate-50 text-slate-200'
                            } ${isAdmin ? 'hover:scale-110 cursor-pointer' : 'cursor-default'}`}
                          >
                            {isPaid ? (
                              <span className="text-xl">✅</span>
                            ) : (
                              <span className="text-xl opacity-50">⭕</span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-6 p-4 bg-slate-100 rounded-2xl text-xs font-bold text-slate-500">
        <div className="flex items-center gap-2">
          <span className="text-xl">✅</span> 납부 완료
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xl opacity-50">⭕</span> 미납
        </div>
      </div>
    </div>
  );
};

export default DuesManager;
