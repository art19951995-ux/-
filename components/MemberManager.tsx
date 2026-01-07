
import React, { useState } from 'react';
import { Member, Position } from '../types';

interface MemberManagerProps {
  members: Member[];
  onAddMember: (member: { name: string; style: Position }) => void;
  onDeleteMember: (id: string) => void;
  isAdmin: boolean;
}

const MemberManager: React.FC<MemberManagerProps> = ({ members, onAddMember, onDeleteMember, isAdmin }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<{id: string, name: string} | null>(null);
  
  const [newMember, setNewMember] = useState({
    name: '',
    style: 'Classic' as Position,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMember.name && newMember.style) {
      onAddMember(newMember);
      setIsModalOpen(false);
      setNewMember({
        name: '',
        style: 'Classic',
      });
    }
  };

  const openDeleteConfirm = (id: string, name: string) => {
    setMemberToDelete({ id, name });
    setIsConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (memberToDelete) {
      onDeleteMember(memberToDelete.id);
      setIsConfirmOpen(false);
      setMemberToDelete(null);
    }
  };

  const getStyleColor = (style: Position) => {
    switch (style) {
      case 'Classic': return 'bg-blue-100 text-blue-700';
      case 'Two-Handed': return 'bg-orange-100 text-orange-700';
      case 'Stroker': return 'bg-red-100 text-red-700';
      case 'Cranker': return 'bg-purple-100 text-purple-700';
      case 'Backup': return 'bg-green-100 text-green-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">회원 관리</h2>
          <p className="text-slate-500">클럽 정규 멤버 정보를 확인합니다. {isAdmin ? '정보를 수정하거나 삭제할 수 있습니다.' : '회원 가입 문의는 관리자에게 하세요.'}</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-md"
          >
            <span>➕</span> 신규 회원 추가
          </button>
        )}
      </header>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {members.length === 0 ? (
          <div className="p-20 text-center">
            <div className="text-6xl mb-4 opacity-20">👥</div>
            <p className="text-slate-400 font-medium">등록된 회원이 없습니다.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                  <th className="px-8 py-4">이름</th>
                  <th className="px-8 py-4">투구 스타일</th>
                  <th className="px-8 py-4 text-center">평균 에버리지</th>
                  {isAdmin && <th className="px-8 py-4 text-right">관리</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map(member => (
                  <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-4 font-bold text-slate-800">{member.name}</td>
                    <td className="px-8 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${getStyleColor(member.style)}`}>
                        {member.style}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-center">
                      <span className="text-sm font-black text-slate-700">{member.averageScore}</span>
                    </td>
                    {isAdmin && (
                      <td className="px-8 py-4 text-right">
                        <div className="flex justify-end gap-3">
                          <button 
                            onClick={() => openDeleteConfirm(member.id, member.name)}
                            className="text-slate-300 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                            title="회원 삭제"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {isAdmin && isConfirmOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-8 text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              ⚠️
            </div>
            <h3 className="text-xl font-bold text-slate-800">회원 삭제 확인</h3>
            <p className="text-slate-500 mt-2">
              <span className="font-bold text-slate-800">[{memberToDelete?.name}]</span> 회원을 정말로 삭제하시겠습니까?<br/>
              이 작업은 되돌릴 수 없으며 모든 점수가 삭제됩니다.
            </p>
            <div className="mt-8 flex gap-3">
              <button 
                onClick={() => setIsConfirmOpen(false)}
                className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-colors"
              >
                취소
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 shadow-lg transition-all"
              >
                삭제하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {isAdmin && isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">새 회원 등록</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">성함</label>
                <input 
                  type="text" 
                  placeholder="회원 이름을 입력하세요"
                  value={newMember.name}
                  onChange={e => setNewMember({...newMember, name: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none transition-all" 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">투구 스타일</label>
                <select 
                  value={newMember.style}
                  onChange={e => setNewMember({...newMember, style: e.target.value as Position})}
                  className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none"
                >
                  <option value="Classic">Classic</option>
                  <option value="Two-Handed">Two-Handed</option>
                  <option value="Stroker">Stroker</option>
                  <option value="Cranker">Cranker</option>
                  <option value="Backup">Backup</option>
                </select>
              </div>
              <div className="pt-4 flex gap-2">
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
                  등록 완료
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberManager;
