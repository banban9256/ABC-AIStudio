import React, { useState, useEffect } from 'react';
import { BookOpen, Sparkles, RefreshCw, Layers, Database } from 'lucide-react';
import { Book, ChatMessage } from './types';
import { booksData } from './data/books';
import MetricsCards from './components/MetricsCards';
import PublisherChart from './components/PublisherChart';
import PriceChart from './components/PriceChart';
import BookTable from './components/BookTable';
import ChatBot from './components/ChatBot';

export default function App() {
  // Main Data Source
  const [books] = useState<Book[]>(booksData);

  // Filter Synchronization States
  const [selectedPublisher, setSelectedPublisher] = useState<string | null>(null);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string | null>(null);

  // ChatBot States (with localStorage persistence)
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('book_rag_chat_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  // Save chat history to localStorage
  useEffect(() => {
    localStorage.setItem('book_rag_chat_history', JSON.stringify(messages));
  }, [messages]);

  // Handle message sending to backend RAG API
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // Create and append user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      // Build a minimal history context to send to API
      const historyContext = updatedMessages.slice(-6).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          history: historyContext
        })
      });

      if (!response.ok) {
        throw new Error('서버로부터 답변을 받아오지 못했습니다.');
      }

      const data = await response.json();

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'model',
        content: data.content,
        sources: data.sources || [],
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error: any) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'model',
        content: `⚠️ 오류: ${error?.message || '네트워크 연결 상태나 API 설정을 확인해 주세요.'}`,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Direct action from directory table to ask chatbot about a specific book
  const handleAskAboutBook = (bookTitle: string) => {
    const promptText = `"${bookTitle}" 이 도서에 대한 상세한 특징과 핵심 추천 포인트를 알려주세요.`;
    handleSendMessage(promptText);

    // Scroll to the chatbot section visually on mobile
    const botElement = document.getElementById('rag-chatbot-card');
    if (botElement) {
      botElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleClearHistory = () => {
    setMessages([]);
    localStorage.removeItem('book_rag_chat_history');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-blue-100 flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <nav className="flex items-center justify-between h-14 px-6 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-xl shadow-xs">B</div>
          <h1 className="text-sm font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
            BIBLIOS <span className="text-slate-400 font-normal hidden sm:inline">| Intelligence Systems</span>
          </h1>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
            RAG RECOMMENDER
          </span>
        </div>
        <div className="flex items-center space-x-4 text-xs font-medium">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button className="px-3 py-1 bg-white rounded shadow-xs text-blue-600 font-bold transition-all">대시보드</button>
            <button className="px-3 py-1 text-slate-400 font-medium cursor-not-allowed">도서 라이브러리</button>
            <button className="px-3 py-1 text-slate-400 font-medium cursor-not-allowed">시장 트렌드</button>
          </div>
          {messages.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 border border-red-100 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              대화 초기화
            </button>
          )}
          <div className="hidden md:flex items-center space-x-2 border-l pl-4 border-slate-200">
            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[10px]">AD</div>
            <span className="text-slate-600 text-[11px] font-bold">관리자 님</span>
          </div>
        </div>
      </nav>

      {/* Main Content Arena */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        {/* KPI Cards section */}
        <MetricsCards books={books} />

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PublisherChart
            books={books}
            selectedPublisher={selectedPublisher}
            onPublisherSelect={setSelectedPublisher}
          />
          <PriceChart
            books={books}
            selectedPriceRange={selectedPriceRange}
            onPriceRangeSelect={setSelectedPriceRange}
          />
        </div>

        {/* Split Section: Directory & RAG Chatbot */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Book Directory Table (8 columns) */}
          <div className="xl:col-span-7">
            <BookTable
              books={books}
              selectedPublisher={selectedPublisher}
              setSelectedPublisher={setSelectedPublisher}
              selectedPriceRange={selectedPriceRange}
              setSelectedPriceRange={setSelectedPriceRange}
              onAskChatbot={handleAskAboutBook}
            />
          </div>

          {/* Right Floating / Collapsible RAG Chatbot (5 columns) */}
          <div className="xl:col-span-5">
            <ChatBot
              messages={messages}
              isLoading={isLoading}
              onSendMessage={handleSendMessage}
            />
          </div>
        </div>
      </main>

      {/* Status Footer */}
      <footer className="h-8 px-6 bg-slate-900 text-slate-400 text-[10px] flex items-center justify-between mt-auto shrink-0">
        <div className="flex items-center space-x-4 font-semibold">
          <span className="flex items-center">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
            시스템 가동중
          </span>
          <span className="hidden sm:inline">DB 동기화: 2026-07-14 18:34 (KST)</span>
        </div>
        <div className="uppercase font-bold tracking-widest text-slate-500 text-[9px]">
          Operational Efficiency Dashboard
        </div>
      </footer>
    </div>
  );
}
