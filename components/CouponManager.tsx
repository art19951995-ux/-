
import React, { useState } from 'react';
import { Member, CouponTransaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface CouponManagerProps {
  members: Member[];
  transactions: CouponTransaction[];
  onAddTransaction: (t: Omit<CouponTransaction, 'id'>) => void;
  isAdmin: boolean;
}

const CouponManager: React.FC<CouponManagerProps> = ({ members, transactions, onAddTransaction, isAdmin }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'USE' as 'PURCHASE' | 'USE',
    amount: 1,
    note: '',
    userName: ''
  });

  const remaining = transactions.reduce((acc, curr) => {
    return curr.type === 'PURCHASE' ? acc + curr.amount : acc - curr.amount;
  }, 0);

  const usageByDate = transactions
    .filter(t => t.type === 'USE')
    .reduce((acc: any, curr) => {
      const date = curr.date.split('-').slice(1).join('/');
      acc[date] = (acc[date] || 0) + curr.amount;
      return acc;
    }, {});

  const chartData = Object.entries(usageByDate).map(([date, count]) => ({ date, count }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTransaction(formData);
    setIsAddModalOpen(false);
    setFormData({ ...formData, amount: 1, note: '', userName: '' });
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">클럽 전체 쿠폰 관리</h2>
          <p className="text-slate-500">공용 쿠폰의 입고 및 날짜별 사용 현황을 확인합니다.</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2"
          >
            <span>➕</span> 내역 기록
          </button>
        )}
      </header>

      {/* Main Stock Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-1 p-8 rounded-3xl shadow-lg flex flex-col justify-center items-center text-center ${
          remaining < 20 && remaining > 0 ? 'bg-red-500 text-white animate-pulse' : 
          remaining <= 0 ? 'bg-slate-400 text-white' : 'bg-slate-900 text-white'
        }`}>
          <span className="text-amber-400 font-bold uppercase tracking-widest text-xs mb-2">현재 클럽 가용 재고</span>
          <div className="flex items-baseline gap-2">
            <span className="text-7xl font-black">{remaining}</span>
            <span className="text-2xl font-bold opacity-60">매</span>
          </div>
          {remaining < 20 && remaining > 0 && <p className="mt-4 font-bold text-red-100">⚠️ 재고가 부족합니다! 추가 구매 필요</p>}
          {remaining <= 0 && <p className="mt-4 font-bold text-slate-200 text-sm">재고가 모두 소진되었습니다.</p>}
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-[240px]">
          <h3 className="font-bold text-slate-700 mb-4 text-sm">최근 날짜별 쿠폰 소모량</h3>
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-300 text-sm italic">사용 이력이 없습니다.</div>
          ) : (
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip />
                <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-800">쿠폰 입출고 로그 (최근순)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-4">날짜</th>
                <th className="px-8 py-4">유형</th>
                <th className="px-8 py-4">수량</th>
                <th className="px-8 py-4">사용자/메모</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-slate-400 italic">로그 기록이 비어있습니다.</td>
                </tr>
              ) : (
                [...transactions].reverse().map(t => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-8 py-4 text-slate-500 text-sm font-medium">{t.date}</td>
                    <td className="px-8 py-4">
                      <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${
                        t.type === 'PURCHASE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {t.type === 'PURCHASE' ? '입고 (+)' : '출고 (-)'}
                      </span>
                    </td>
                    <td className="px-8 py-4 font-black text-slate-800">
                      {t.type === 'PURCHASE' ? '+' : '-'}{t.amount}매
                    </td>
                    <td className="px-8 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-700">{t.note}</span>
                        {t.userName && <span className="text-[10px] text-amber-600 font-bold">{t.userName}</span>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAdmin && isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">쿠폰 사용/입고 기록</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">날짜</label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">유형</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, type: 'USE'})}
                    className={`p-3 rounded-xl font-bold border-2 transition-all ${
                      formData.type === 'USE' ? 'bg-red-50 border-red-500 text-red-600' : 'border-slate-100 text-slate-400'
                    }`}
                  >
                    사용 (출고)
                  </button>
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, type: 'PURCHASE'})}
                    className={`p-3 rounded-xl font-bold border-2 transition-all ${
                      formData.type === 'PURCHASE' ? 'bg-green-50 border-green-500 text-green-600' : 'border-slate-100 text-slate-400'
                    }`}
                  >
                    구매 (입고)
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">수량</label>
                  <input 
                    type="number" 
                    min="1"
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: parseInt(e.target.value)})}
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                    required 
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">사용자(선택)</label>
                  <input 
                    type="text" 
                    value={formData.userName}
                    placeholder="이름"
                    onChange={e => setFormData({...formData, userName: e.target.value})}
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">메모/적요</label>
                <input 
                  type="text" 
                  value={formData.note}
                  placeholder="예: 정기전 연습 경기용"
                  onChange={e => setFormData({...formData, note: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50"
                >
                  취소
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800"
                >
                  기록 저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponManager;
