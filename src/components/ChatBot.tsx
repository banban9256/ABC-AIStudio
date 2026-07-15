import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, BookOpen, User, HelpCircle, Bot, Loader2, ArrowRight } from 'lucide-react';
import { ChatMessage, Book } from '../types';

interface ChatBotProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
}

export default function ChatBot({ messages, isLoading, onSendMessage }: ChatBotProps) {
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Suggested prompts for users to quickly trigger RAG
  const suggestedPrompts = [
    "교사를 위한 AI 수업 도서 추천해줘 🏫",
    "클로드 코드 관련 책 다 모아줘 💻",
    "제미나이 활용법 책은 뭐가 있어? 🔮",
    "가장 저렴한 파이썬 코딩 입문서가 뭐야? 🪙"
  ];

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText);
    setInputText('');
  };

  return (
    <div id="rag-chatbot-card" className="bg-white rounded-xl border border-slate-200 shadow-lg h-[650px] flex flex-col overflow-hidden">
      {/* Bot Header */}
      <div className="bg-slate-50 px-5 py-4 flex items-center justify-between border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 tracking-tight">AI 도서 큐레이터 (RAG)</h3>
            <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
              Gemini 3.5 Flash 실시간 정보 검색 구동 중
            </p>
          </div>
        </div>
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800">지능형 큐레이션 서비스</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                보유한 도서 DB를 기반으로 맞춤 질문과 핵심 정보를 찾아드립니다. 추천 키워드를 통해 즉시 테스트해 보세요.
              </p>
            </div>

            {/* Quick Prompts Container */}
            <div className="w-full max-w-sm space-y-2 pt-2">
              {suggestedPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(prompt)}
                  className="w-full text-left p-3 bg-slate-50 hover:bg-blue-50/50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:text-blue-800 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <span>{prompt}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  id={`chat-msg-${msg.id}`}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Left Bot Icon */}
                  {!isUser && (
                    <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0 shadow-xs">
                      AI
                    </div>
                  )}

                  {/* Message Bubble */}
                  <div className={`max-w-[85%] space-y-2`}>
                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-2xs font-medium whitespace-pre-wrap ${
                        isUser
                          ? 'bg-blue-600 text-white rounded-tr-none font-semibold'
                          : 'bg-slate-100 text-slate-800 rounded-tl-none'
                      }`}
                    >
                      {msg.content}
                    </div>

                    {/* RAG Sources visualizer */}
                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="p-3 bg-blue-50/40 border border-blue-100/70 rounded-xl space-y-2">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-blue-800 uppercase tracking-wider">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>참조된 라이브러리 도서 ({msg.sources.length}건)</span>
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {msg.sources.map((book) => (
                            <div key={book.id} className="bg-white p-2 rounded-lg border border-blue-100/40 flex flex-col text-[11px] hover:border-blue-300 transition-colors">
                              <span className="font-bold text-slate-800 line-clamp-1">{book.title}</span>
                              <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1">
                                <span>{book.author} | {book.publisher}</span>
                                <span className="font-bold text-blue-600">{book.priceString}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <span className={`text-[9px] text-slate-400 block ${isUser ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Thinking Indicator */}
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0 shadow-xs animate-pulse">
                  AI
                </div>
                <div className="max-w-[85%] space-y-2">
                  <div className="p-3.5 rounded-2xl bg-slate-100 text-slate-500 rounded-tl-none flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                    <span className="text-xs font-semibold">도서 데이터 정보 융합 중...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Suggestion Pills */}
      <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex space-x-2 overflow-x-auto shrink-0 scrollbar-none">
        <button onClick={() => onSendMessage("가장 평점이 높은 AI 교재 추천해줘")} className="whitespace-nowrap px-3 py-1 rounded-full border border-slate-200 text-[10px] font-bold text-slate-600 hover:bg-slate-50 transition-colors">대출 순위</button>
        <button onClick={() => onSendMessage("실무 프로젝트 입문용 책 보여줘")} className="whitespace-nowrap px-3 py-1 rounded-full border border-slate-200 text-[10px] font-bold text-slate-600 hover:bg-slate-50 transition-colors">추천 도서</button>
      </div>

      {/* Input area */}
      <div className="p-4 bg-white border-t border-slate-100 shrink-0">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isLoading ? "정보를 분석하고 있습니다..." : "질문을 입력하세요..."}
            disabled={isLoading}
            className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 disabled:bg-slate-100 transition-all text-slate-800 placeholder-slate-400"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="absolute right-2 top-2 p-1 text-blue-600 hover:bg-blue-50 disabled:opacity-40 disabled:hover:bg-transparent rounded transition-all cursor-pointer"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path>
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
