
import React, { useState } from 'react';

interface AdminLoginProps {
  onLogin: (password: string) => boolean;
  onClose: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin, onClose }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onLogin(password)) {
      onClose();
    } else {
      setError(true);
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
            🔐
          </div>
          <h3 className="text-xl font-bold text-slate-800">관리자 로그인</h3>
          <p className="text-sm text-slate-500 mt-2">클럽 관리를 위해 비밀번호를 입력하세요.</p>
          
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <input 
                type="password" 
                placeholder="비밀번호 입력"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(false); }}
                className={`w-full border ${error ? 'border-red-500' : 'border-slate-200'} rounded-xl p-4 text-center text-xl tracking-widest focus:ring-2 focus:ring-amber-500 outline-none transition-all`}
                autoFocus
                required
              />
              {error && <p className="text-red-500 text-xs mt-2 font-bold">비밀번호가 일치하지 않습니다.</p>}
            </div>
            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-colors"
              >
                취소
              </button>
              <button 
                type="submit" 
                className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 shadow-lg transition-all"
              >
                확인
              </button>
            </div>
          </form>
          <p className="text-[10px] text-slate-400 mt-6 uppercase tracking-widest font-bold">Smile Bowling Master Security</p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
