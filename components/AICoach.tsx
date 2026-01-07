
import React, { useState, useRef, useEffect } from 'react';
import { Member } from '../types';
import { getAICoachAdvice } from '../services/geminiService';

interface AICoachProps {
  members: Member[];
}

const AICoach: React.FC<AICoachProps> = ({ members }) => {
  const [query, setQuery] = useState('');
  const [chat, setChat] = useState<{ role: 'user' | 'bot'; text: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat]);

  const handleSend = async () => {
    if (!query.trim() || isLoading) return;

    const userMsg = query;
    setQuery('');
    setChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    // Call service with corrected parameters (Match removed)
    const advice = await getAICoachAdvice(members, userMsg);
    setChat(prev => [...prev, { role: 'bot', text: advice }]);
    setIsLoading(false);
  };

  const quickQuestions = [
    "현재 우리 클럽 회원들의 투구 스타일 분포 분석해줘.",
    "에버리지를 높이기 위한 스페어 처리 연습법은?",
    "투핸드 볼링 입문자를 위한 자세 교정 팁 알려줘.",
    "오일 패턴에 따른 볼 선택 가이드 추천해줘."
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <header className="px-6 py-4 bg-amber-50 border-b border-amber-100 flex items-center gap-3">
        <span className="text-2xl">🤖</span>
        <div>
          <h3 className="font-bold text-slate-800">VolUp AI 전략 코치</h3>
          <p className="text-xs text-amber-600 font-medium">실시간 전술 분석 및 훈련 제안</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {chat.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center text-4xl animate-bounce">
              🎳
            </div>
            <div>
              <h4 className="text-xl font-bold text-slate-800">안녕하세요! VolUp AI 코치입니다.</h4>
              <p className="text-slate-500 mt-2">클럽 데이터에 기반한 맞춤형 조언을 드릴 수 있습니다.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {quickQuestions.map((q, i) => (
                <button 
                  key={i} 
                  onClick={() => setQuery(q)}
                  className="p-3 text-sm text-left bg-slate-50 hover:bg-amber-50 border border-slate-100 rounded-xl text-slate-600 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {chat.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
              msg.role === 'user' 
                ? 'bg-amber-500 text-white rounded-tr-none' 
                : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200'
            }`}>
              <div className="whitespace-pre-wrap leading-relaxed">
                {msg.text}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none border border-slate-200">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="코치에게 질문을 남겨보세요..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !query.trim()}
            className="bg-amber-500 hover:bg-amber-600 text-white px-6 rounded-xl font-bold transition-colors disabled:opacity-50"
          >
            전송
          </button>
        </div>
      </div>
    </div>
  );
};

export default AICoach;
