
import React, { useState, useEffect } from 'react';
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
    memberId: '',
    date: new Date().toISOString().split('T')[0],
    game1: 0,
    game2: 0,
    game3: 0
  });

  // Initial member selection
  useEffect(() => {
    if (members.length > 0 && !formData.memberId) {
      setFormData(prev => ({ ...prev, memberId: members[0].id }));
    }
  }, [members]);

  const activeGames = [Number(formData.game1), Number(formData.game2), Number(formData.game3)].filter(g => g > 0);
  const totalPins = activeGames.reduce((a, b) => a + b, 0);
  const liveDailyAvg = activeGames.length > 0 ? Math.round(totalPins / activeGames.length) : 0;

  const memberAverages = members
    .map(m => ({
      id: m.id,
      name: m.name,
      avg: m.averageScore
    }))
    .sort((a, b) => b.avg - a.avg);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.memberId && formData.date && activeGames.length > 0) {
      const entry: ScoreEntry = {
        date: formData.date,
        games: activeGames,
        dailyAvg: liveDailyAvg
      };
      onRecordScore(formData.memberId, entry);
      setIsModalOpen(false);
      setFormData(prev => ({ ...prev, game1: 0, game2: 0, game3: 0 }));
    } else {
      alert("최소 1게임 이상의 점수를 입력해주세요.");
    }
  };

  // Fix: Explicitly cast to string[] to resolve 'unknown' type errors during build for localeCompare and split
  const allDates = (Array.from(new Set(members.flatMap(m => m.scores.map(s => s.date)))) as string[]).sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">점수 기록 센터</h2>
          <p className="text-slate-500">회원별 점수를 통합 관리합니다.</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-md"
          >
            <span>🎯</span> 3게임 점수 등록
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ranking Board */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">🏆 실시간 에버리지 랭킹</h3>
          <div className="space-y-3">
            {memberAverages.length === 0 ? (
              <p className="text-slate-400 text-center py-10 text-sm italic">등록된 회원이 없습니다.</p>
            ) : (
              memberAverages.slice(0, 5).map((m, i) => (
                <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs ${i === 0 ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                      {i + 1}
                    </span>
                    <span className="font-bold text-slate-700">{m.name}</span>
                  </div>
                  <span className="font-black text-slate-800 text-lg">{m.avg}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Score Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-[350px]">
          <h3 className="font-bold text-slate-700 mb-4">전체 회원 평균 점수 분포</h3>
          {memberAverages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-300">데이터를 먼저 등록해주세요.</div>
          ) : (
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={memberAverages}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={10} />
                <YAxis domain={[0, 300]} fontSize={10} />
                <Tooltip cursor={{fill: '#fff7ed'}} />
                <Bar dataKey="avg" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Log Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-800">일자별 일일 에버리지 현황</h3>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Hover to see per-game scores</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-4 sticky left-0 bg-white z-10 w-32 border-r border-slate-100">이름</th>
                {allDates.map(date => (
                  <th key={date} className="px-6 py-4 text-center">{date.split('-').slice(1).join('/')}</th>
                ))}
                <th className="px-8 py-4 text-center font-black text-slate-800 bg-amber-50">통산 AVG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {members.map(member => (
                <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-4 font-bold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-50">{member.name}</td>
                  {allDates.map(date => {
                    const entry = member.scores.find(s => s.date === date);
                    return (
                      <td key={date} className="px-6 py-4 text-center group relative">
                        {entry ? (
                          <div className="flex flex-col items-center">
                            <span className="text-slate-700 font-bold">{entry.dailyAvg}</span>
                            <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-[10px] rounded shadow-xl z-20 whitespace-nowrap">
                              {entry.games.join(' / ')}
                            </div>
                          </div>
                        ) : '-'}
                      </td>
                    );
                  })}
                  <td className="px-8 py-4 text-center bg-amber-50/50">
                    <span className="text-amber-600 font-black">{member.averageScore}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Modal */}
      {isAdmin && isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">통합 점수 등록</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">회원 선택</label>
                <select 
                  value={formData.memberId}
                  onChange={e => setFormData({...formData, memberId: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none"
                  required
                >
                  {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">날짜</label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                  required 
                />
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map(n => (
                  <div key={n}>
                    <label className="block text-xs font-bold text-slate-400 mb-1">{n}G</label>
                    <input 
                      type="number" 
                      min="0" max="300"
                      placeholder="0"
                      value={formData[`game${n}` as keyof typeof formData] || ''}
                      onChange={e => setFormData({...formData, [`game${n}`]: parseInt(e.target.value) || 0})}
                      className="w-full border border-slate-200 rounded-xl p-3 text-center font-black text-slate-800 focus:ring-2 focus:ring-amber-500 outline-none" 
                    />
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl flex justify-between items-center border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">오늘의 에버리지</span>
                  <div className="text-3xl font-black text-amber-500">{liveDailyAvg}</div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">총 핀수</span>
                  <div className="text-xl font-bold text-slate-600">{totalPins}</div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50"
                >
                  취소
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 shadow-lg"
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

export default ScoreTracker;
