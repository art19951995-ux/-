
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import Dashboard from './components/Dashboard';
import MemberManager from './components/MemberManager';
import ScoreTracker from './components/ScoreTracker';
import DuesManager from './components/DuesManager';
import CouponManager from './components/CouponManager';
import AdminLogin from './components/AdminLogin';
import { ViewType, Member, Announcement, CouponTransaction, ScoreEntry } from './types';
import { INITIAL_MEMBERS, INITIAL_ANNOUNCEMENTS, INITIAL_COUPON_TRANSACTIONS } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [couponTransactions, setCouponTransactions] = useState<CouponTransaction[]>(INITIAL_COUPON_TRANSACTIONS);
  
  // Auth State
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('1995'); // Initial password set to 1995
  
  // Password Change State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [passwordError, setPasswordError] = useState('');

  // Announcement States
  const [isAnnModalOpen, setIsAnnModalOpen] = useState(false);
  const [isAnnDeleteConfirmOpen, setIsAnnDeleteConfirmOpen] = useState(false);
  const [annToDelete, setAnnToDelete] = useState<Announcement | null>(null);
  const [newAnn, setNewAnn] = useState({ title: '', content: '' });

  const handleAdminLogin = (password: string) => {
    if (password === adminPassword) {
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setCurrentView('dashboard');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.current !== adminPassword) {
      setPasswordError('현재 비밀번호가 일치하지 않습니다.');
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordError('새 비밀번호가 서로 일치하지 않습니다.');
      return;
    }
    if (passwordForm.new.length < 4) {
      setPasswordError('비밀번호는 최소 4자리 이상이어야 합니다.');
      return;
    }

    setAdminPassword(passwordForm.new);
    setIsPasswordModalOpen(false);
    setPasswordForm({ current: '', new: '', confirm: '' });
    setPasswordError('');
    alert('비밀번호가 성공적으로 변경되었습니다.');
  };

  const addMember = (newMemberData: any) => {
    if (!isAdmin) return;
    const member: Member = {
      ...newMemberData,
      id: Math.random().toString(36).substr(2, 9),
      scores: [],
      averageScore: 0,
      duesPaidMonths: [],
      couponsRemaining: 0,
      couponHistory: []
    };
    setMembers(prev => [...prev, member]);
  };

  const deleteMember = (id: string) => {
    if (!isAdmin) return;
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const addAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newAnn.title || !newAnn.content) return;
    
    const announcement: Announcement = {
      id: Math.random().toString(36).substr(2, 9),
      title: newAnn.title,
      content: newAnn.content,
      date: new Date().toISOString().split('T')[0],
      author: '마스터 관리자'
    };
    
    setAnnouncements(prev => [announcement, ...prev]);
    setNewAnn({ title: '', content: '' });
    setIsAnnModalOpen(false);
  };

  const triggerAnnDelete = (ann: Announcement) => {
    if (!isAdmin) return;
    setAnnToDelete(ann);
    setIsAnnDeleteConfirmOpen(true);
  };

  const confirmDeleteAnnouncement = () => {
    if (annToDelete) {
      setAnnouncements(prev => prev.filter(a => a.id !== annToDelete.id));
      setIsAnnDeleteConfirmOpen(false);
      setAnnToDelete(null);
    }
  };

  const addCouponTransaction = (t: Omit<CouponTransaction, 'id'>) => {
    if (!isAdmin) return;
    const transaction: CouponTransaction = {
      ...t,
      id: Math.random().toString(36).substr(2, 9),
    };
    setCouponTransactions(prev => [...prev, transaction]);
  };

  const toggleDues = (memberId: string, monthKey: string) => {
    if (!isAdmin) return;
    setMembers(prevMembers => prevMembers.map(m => {
      if (m.id === memberId) {
        const isPaid = m.duesPaidMonths.includes(monthKey);
        const newDues = isPaid 
          ? m.duesPaidMonths.filter(d => d !== monthKey)
          : [...m.duesPaidMonths, monthKey];
        return { ...m, duesPaidMonths: newDues };
      }
      return m;
    }));
  };

  const recordScore = (memberId: string, entry: ScoreEntry) => {
    if (!isAdmin) return;
    setMembers(prevMembers => prevMembers.map(m => {
      if (m.id === memberId) {
        const newScores = [...m.scores, entry];
        const allGames = newScores.flatMap(s => s.games);
        const totalPins = allGames.reduce((acc, curr) => acc + curr, 0);
        const totalGames = allGames.length;
        const newAvg = totalGames > 0 ? Math.round(totalPins / totalGames) : 0;
        
        return { ...m, scores: newScores, averageScore: newAvg };
      }
      return m;
    }));
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard members={members} couponTransactions={couponTransactions} />;
      case 'members':
        return <MemberManager members={members} onAddMember={addMember} onDeleteMember={deleteMember} isAdmin={isAdmin} />;
      case 'scores':
        return <ScoreTracker members={members} onRecordScore={recordScore} isAdmin={isAdmin} />;
      case 'dues':
        return <DuesManager members={members} onToggleDues={toggleDues} isAdmin={isAdmin} />;
      case 'coupons':
        return (
          <CouponManager 
            members={members} 
            transactions={couponTransactions} 
            onAddTransaction={addCouponTransaction}
            isAdmin={isAdmin}
          />
        );
      case 'announcements':
        return (
          <div className="space-y-6">
             <header className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">클럽 공지사항</h2>
                <p className="text-slate-500">클럽의 중요한 소식을 회원들과 공유합니다.</p>
              </div>
              {isAdmin && (
                <button 
                  onClick={() => setIsAnnModalOpen(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-md transition-colors"
                >
                  <span>📝</span> 공지 등록
                </button>
              )}
            </header>

            {announcements.length === 0 ? (
              <div className="bg-white p-20 rounded-3xl border border-slate-100 text-center">
                <p className="text-slate-400 font-medium">새로운 공지사항이 아직 없습니다.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {announcements.map(ann => (
                  <div key={ann.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 transition-all hover:shadow-md relative group">
                    {isAdmin && (
                      <button 
                        onClick={() => triggerAnnDelete(ann)}
                        className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                        title="공지 삭제"
                      >
                        ✕
                      </button>
                    )}
                    <div className="flex justify-between items-start mb-2 pr-8">
                      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <span className="text-amber-500">📌</span> {ann.title}
                      </h3>
                      <span className="text-xs text-slate-400 font-medium">{ann.date}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed mb-4 text-sm whitespace-pre-wrap">{ann.content}</p>
                    <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">👤</div>
                      <span className="text-xs font-bold text-slate-500">{ann.author}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Announcement Creation Modal */}
            {isAdmin && isAnnModalOpen && (
              <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="text-xl font-bold text-slate-800">새 공지사항 등록</h3>
                    <button onClick={() => setIsAnnModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                  </div>
                  <form onSubmit={addAnnouncement} className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">제목</label>
                      <input 
                        type="text" 
                        placeholder="공지 제목을 입력하세요"
                        value={newAnn.title}
                        onChange={e => setNewAnn({...newAnn, title: e.target.value})}
                        className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">내용</label>
                      <textarea 
                        rows={5}
                        placeholder="회원들에게 알릴 내용을 상세히 적어주세요"
                        value={newAnn.content}
                        onChange={e => setNewAnn({...newAnn, content: e.target.value})}
                        className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none resize-none" 
                        required 
                      />
                    </div>
                    <div className="pt-4 flex gap-2">
                      <button 
                        type="button" 
                        onClick={() => setIsAnnModalOpen(false)}
                        className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50"
                      >
                        취소
                      </button>
                      <button 
                        type="submit" 
                        className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 shadow-lg"
                      >
                        공지 게시
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Announcement Deletion Confirmation Modal */}
            {isAdmin && isAnnDeleteConfirmOpen && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-8 text-center animate-in fade-in zoom-in duration-200">
                  <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                    🗑️
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">공지사항 삭제 확인</h3>
                  <p className="text-slate-500 mt-2">
                    <span className="font-bold text-slate-800">[{annToDelete?.title}]</span><br/>
                    이 공지사항을 정말로 삭제하시겠습니까?
                  </p>
                  <div className="mt-8 flex gap-3">
                    <button 
                      onClick={() => setIsAnnDeleteConfirmOpen(false)}
                      className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                    >
                      취소
                    </button>
                    <button 
                      onClick={confirmDeleteAnnouncement}
                      className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 shadow-lg transition-all"
                    >
                      삭제하기
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView} 
        isAdmin={isAdmin} 
        onLogout={handleLogout} 
        onLoginClick={() => setIsLoginModalOpen(true)}
        onPasswordChangeClick={() => setIsPasswordModalOpen(true)}
      />
      
      <main className="flex-1 pb-24 md:pb-8">
        {isAdmin && (
          <div className="bg-amber-500 text-white text-[10px] font-black uppercase tracking-[0.2em] py-1 text-center sticky top-0 z-50 shadow-sm">
            Administrator Mode Active
          </div>
        )}
        
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-40 md:hidden">
           <h1 className="text-xl font-black text-amber-500 flex items-center gap-2">
            <span>😊</span> 스마일 볼링마스터
          </h1>
          <button 
            onClick={isAdmin ? handleLogout : () => setIsLoginModalOpen(true)}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs"
          >
            {isAdmin ? 'OUT' : 'IN'}
          </button>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>

      <MobileNav currentView={currentView} setView={setCurrentView} />

      {/* Admin Login Modal */}
      {isLoginModalOpen && (
        <AdminLogin 
          onLogin={handleAdminLogin} 
          onClose={() => setIsLoginModalOpen(false)} 
        />
      )}

      {/* Password Change Modal */}
      {isAdmin && isPasswordModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">비밀번호 변경</h3>
              <button onClick={() => setIsPasswordModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handlePasswordChange} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">현재 비밀번호</label>
                <input 
                  type="password" 
                  value={passwordForm.current}
                  onChange={e => setPasswordForm({...passwordForm, current: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                  required 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">새 비밀번호</label>
                <input 
                  type="password" 
                  value={passwordForm.new}
                  onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                  required 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">새 비밀번호 확인</label>
                <input 
                  type="password" 
                  value={passwordForm.confirm}
                  onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                  required 
                />
              </div>
              
              {passwordError && (
                <div className="text-red-500 text-xs font-bold bg-red-50 p-2 rounded-lg border border-red-100">
                  ⚠️ {passwordError}
                </div>
              )}

              <div className="pt-2 flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50"
                >
                  취소
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800"
                >
                  변경 저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
