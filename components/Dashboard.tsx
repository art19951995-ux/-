
import React from 'react';
import { Member, CouponTransaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  members: Member[];
  couponTransactions: CouponTransaction[];
}

const Dashboard: React.FC<DashboardProps> = ({ members, couponTransactions }) => {
  const totalMembers = members.length;
  const currentMonth = "2024-05";
  const paidCount = members.filter(m => m.duesPaidMonths.includes(currentMonth)).length;
  
  const remainingCoupons = couponTransactions.reduce((acc, curr) => {
    return curr.type === 'PURCHASE' ? acc + curr.amount : acc - curr.amount;
  }, 0);
  
  const clubAvg = members.length > 0 
    ? Math.round(members.reduce((acc, curr) => acc + curr.averageScore, 0) / members.length)
    : 0;

  const styleData = [
    { name: 'Classic', value: members.filter(m => m.style === 'Classic').length },
    { name: 'Two-Hand', value: members.filter(m => m.style === 'Two-Handed').length },
    { name: 'Stroker', value: members.filter(m => m.style === 'Stroker').length },
    { name: 'Cranker', value: members.filter(m => m.style === 'Cranker').length },
    { name: 'Backup', value: members.filter(m => m.style === 'Backup').length },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">클럽 운영 현황</h2>
        <p className="text-slate-500">오늘의 볼링 클럽 주요 지표입니다.</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <span className="text-slate-400 text-xs font-bold uppercase">클럽 평균 점수</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-800">{clubAvg}</span>
            <span className="text-slate-400 text-xs font-bold">AVG</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <span className="text-slate-400 text-xs font-bold uppercase">5월 회비 납부율</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl font-black text-green-500">{Math.round((paidCount/totalMembers)*100)}%</span>
            <span className="text-slate-400 text-xs font-bold">{paidCount}/{totalMembers}</span>
          </div>
        </div>
        <div className={`p-6 rounded-xl shadow-sm border ${
          remainingCoupons < 20 ? 'bg-red-50 border-red-200' : 'bg-white border-slate-100'
        }`}>
          <span className="text-slate-400 text-xs font-bold uppercase">전체 재고 쿠폰</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className={`text-3xl font-black ${remainingCoupons < 20 ? 'text-red-600' : 'text-amber-500'}`}>
              {remainingCoupons}
            </span>
            <span className="text-slate-400 text-xs font-bold">매</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <span className="text-slate-400 text-xs font-bold uppercase">전체 회원</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl font-black text-blue-500">{totalMembers}</span>
            <span className="text-slate-400 text-xs font-bold">명</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Style Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80">
          <h3 className="font-bold text-slate-700 mb-4 text-sm">볼링 스타일 분포</h3>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={styleData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Rankers Preview */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80 overflow-hidden">
          <h3 className="font-bold text-slate-700 mb-4 text-sm">클럽 실시간 랭킹 (AVG)</h3>
          <div className="space-y-4">
            {[...members].sort((a,b) => b.averageScore - a.averageScore).slice(0, 5).map((m, i) => (
              <div key={m.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${i === 0 ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
                    {i + 1}
                  </span>
                  <span className="font-bold text-slate-700">{m.name}</span>
                </div>
                <span className="font-black text-slate-900">{m.averageScore}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
