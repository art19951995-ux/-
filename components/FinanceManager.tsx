
import React from 'react';
import { Member } from '../types';

interface FinanceManagerProps {
  members: Member[];
}

const FinanceManager: React.FC<FinanceManagerProps> = ({ members }) => {
  const currentMonth = "2024-05";
  const prevMonth = "2024-04";

  const totalCoupons = members.reduce((acc, curr) => acc + curr.couponsRemaining, 0);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">재정 관리 센터</h2>
        <p className="text-slate-500">회비 납부 현황 및 쿠폰 잔액을 관리합니다.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <span className="text-slate-400 text-xs font-bold uppercase">이번 달 회비 납부율</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-800">
              {Math.round((members.filter(m => m.duesPaidMonths.includes(currentMonth)).length / members.length) * 100)}%
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <span className="text-slate-400 text-xs font-bold uppercase">전체 잔여 쿠폰</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-orange-500">{totalCoupons}</span>
            <span className="text-slate-400 text-sm font-bold">개</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <span className="text-slate-400 text-xs font-bold uppercase">이달의 쿠폰 소진량</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-500">12</span>
            <span className="text-slate-400 text-sm font-bold">건</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dues Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-700">월별 회비 납부 현황</h3>
            <span className="text-xs text-slate-400">최근 2개월</span>
          </div>
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase">
              <tr>
                <th className="px-6 py-3">이름</th>
                <th className="px-6 py-3 text-center">4월</th>
                <th className="px-6 py-3 text-center">5월</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map(member => (
                <tr key={member.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium text-slate-700">{member.name}</td>
                  <td className="px-6 py-3 text-center">
                    {member.duesPaidMonths.includes(prevMonth) ? (
                      <span className="text-green-500 font-bold text-sm">● 납부</span>
                    ) : (
                      <span className="text-red-300 text-sm">○ 미납</span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-center">
                    {member.duesPaidMonths.includes(currentMonth) ? (
                      <span className="text-green-500 font-bold text-sm">● 납부</span>
                    ) : (
                      <span className="text-red-400 font-bold text-sm cursor-pointer hover:underline">○ 미납</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Coupons List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-700">멤버별 잔여 쿠폰 및 사용량</h3>
          </div>
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase">
              <tr>
                <th className="px-6 py-3">이름</th>
                <th className="px-6 py-3">잔여 쿠폰</th>
                <th className="px-6 py-3">누적 사용량</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map(member => (
                <tr key={member.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium text-slate-700">{member.name}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded font-black text-xs ${
                      member.couponsRemaining < 2 ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                    }`}>
                      {member.couponsRemaining}개
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-500 text-sm">
                    {member.couponHistory.reduce((a, b) => a + b.count, 0)}회
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinanceManager;
