
import React, { useState } from 'react';
import { Member, ScoreEntry } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ScoreTrackerProps {
  members: Member[];
  onRecordScore: (memberId: string, entry: ScoreEntry) => void;
  isAdmin: boolean;
}

const ScoreTracker: React.FC<ScoreTrackerProps> = ({ members, onRecordScore, isAdmin }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    memberId: members[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    value: 150
  });

  const memberAverages = members
    .map(m => ({
      id: m.id,
      name: m.name,
      avg: m.averageScore
    }))
    .sort((a, b) => b.avg - a.avg);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.memberId && formData.date && formData.value) {
      onRecordScore(formData.memberId, { date: formData.date, value: formData.value });
      setIsModalOpen(false);
    }
  };

  const allDates = Array.from(new Set(members.flatMap(m => m.scores.map(s => s.date)))).sort();

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">점수 기록 센터</h2>
          <p className="text-slate-500">회원별 점수를 날짜별로 확인하고 에버리지를 분석합니다.</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-md"
          >
            <span>🎯</span> 점수 기록하기
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ranking Board */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
            🏆 에버리지(AVG) 랭킹
          </h3>
          <div className="space-y-3">
            {memberAverages.length === 0 ? (
              <p className="text-slate-400 text-center py-10 text-sm">데이터가 없습니다.</p>
            ) : (
              memberAverages.slice(0, 10).map((m, i) => (
                <div key={m.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${
                      i === 0 ? 'bg-amber-100 text-amber-600' : 
                      i === 1 ? 'bg-slate-200 text-slate-600' :
                      i === 2 ? 'bg-orange-50 text-orange-600' : 'bg-slate-50 text-slate-400'
                    }`}>
                      {i + 1}
                    </span>
                    <span className="font-bold text-slate-700">{m.name}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-black text-slate-800 text-lg">{m.avg}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">AVG</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Score Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-[450px]">
          <h3 className="font-bold text-slate-700 mb-4">전체 회원 에버리지 분포</h3>
          {memberAverages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-300">표시할 데이터가 없습니다.</div>
          ) : (
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={memberAverages}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={10} interval={0} angle={-45} textAnchor="end" height={80} />
                <YAxis domain={[100, 300]} fontSize={12} />
                <Tooltip />
                <Bar dataKey="avg" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Date-wise Detail Log */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">날짜별 경기 상세 기록</h3>
          <span className="text-xs text-slate-400 font-medium">전체 기간</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-4 sticky left-0 bg-white z-10 w-32 border-r border-slate-100">회원명</th>
                {allDates.map(date => (
                  <th key={date} className="px-6 py-4 text-center">{date.split('-').slice(1).join('/')}</th>
                ))}
                <th className="px-8 py-4 text-center font-black text-slate-800 bg-amber-50">평균</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={allDates.length + 2} className="px-8 py-20 text-center text-slate-400">등록된 회원이 없습니다.</td>
                </tr>
              ) : (
                members.map(member => (
                  <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-8 py-4 font-bold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-50">
                      {member.name}
                    </td>
                    {allDates.map(date => {
                      const score = member.scores.find(s => s.date === date);
                      return (
                        <td key={date} className="px-6 py-4 text-center text-slate-600 font-medium">
                          {score ? score.value : '-'}
                        </td>
                      );
                    })}
                    <td className="px-8 py-4 text-center bg-amber-50/50">
                      <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-black text-sm shadow-sm">
                        {member.averageScore}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAdmin && isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">새 점수 기록</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">회원 선택</label>
                <select 
                  value={formData.memberId}
                  onChange={e => setFormData({...formData, memberId: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                  required
                >
                  <option value="" disabled>회원을 선택하세요</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">경기 날짜</label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none transition-all" 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">볼링 점수</label>
                <div className="relative">
                  <input 
                    type="number" 
                    min="0"
                    max="300"
                    value={formData.value}
                    onChange={e => setFormData({...formData, value: parseInt(e.target.value) || 0})}
                    className="w-full border border-slate-200 rounded-xl p-3 pr-12 text-2xl font-black text-slate-800 focus:ring-2 focus:ring-amber-500 outline-none transition-all" 
                    required 
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold">점</span>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  취소
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-colors shadow-lg"
                >
                  저장하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScoreTracker;
