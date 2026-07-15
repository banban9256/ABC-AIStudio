import React from 'react';
import { BookOpen, Award, Sparkles, Receipt } from 'lucide-react';
import { Book } from '../types';

interface MetricsCardsProps {
  books: Book[];
}

export default function MetricsCards({ books }: MetricsCardsProps) {
  // Compute metrics
  const totalBooks = books.length;
  
  const totalPrice = books.reduce((sum, book) => sum + book.price, 0);
  const averagePrice = totalBooks > 0 ? Math.round(totalPrice / totalBooks) : 0;
  
  // Find top publisher
  const publisherCounts = books.reduce((acc, book) => {
    acc[book.publisher] = (acc[book.publisher] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  let topPublisher = { name: '-', count: 0 };
  Object.entries(publisherCounts).forEach(([name, count]) => {
    if (count > topPublisher.count) {
      topPublisher = { name, count };
    }
  });

  // AI & Tech Specialized count
  // Filter books with "AI", "클로드", "제미나이", "챗GPT", "코딩", "에듀테크", "프롬프트", "파이썬", "반도체"
  const aiKeywords = ["ai", "클로드", "제미나이", "gpt", "코딩", "에듀테크", "프롬프트", "파이썬", "반도체", "인공지능"];
  const aiCount = books.filter(book => {
    const text = (book.title + " " + book.tags.join(" ")).toLowerCase();
    return aiKeywords.some(keyword => text.includes(keyword));
  }).length;

  const metrics = [
    {
      id: "metric-total",
      label: "보유 도서 총계",
      value: `${totalBooks}권`,
      sub: "최신 기술/학술 서적 데이터셋",
      icon: BookOpen,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      badge: "+2.4%",
      badgeClass: "text-emerald-600 bg-emerald-50"
    },
    {
      id: "metric-price",
      label: "평균 도서 가격",
      value: `${averagePrice.toLocaleString()}원`,
      sub: `총 자산가치: ${totalPrice.toLocaleString()}원`,
      icon: Receipt,
      bgColor: "bg-emerald-50",
      iconColor: "text-emerald-600",
      badge: "표준 정가",
      badgeClass: "text-blue-600 bg-blue-50"
    },
    {
      id: "metric-publisher",
      label: "최다 도서 출판사",
      value: topPublisher.name,
      sub: `배급 수량: ${topPublisher.count}권 보유`,
      icon: Award,
      bgColor: "bg-amber-50",
      iconColor: "text-amber-600",
      badge: "점유율 1위",
      badgeClass: "text-amber-600 bg-amber-50"
    },
    {
      id: "metric-ai",
      label: "AI 융합 지식 비율",
      value: `${Math.round((aiCount / totalBooks) * 100)}%`,
      sub: `AI/신기술 분야: ${aiCount}권`,
      icon: Sparkles,
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
      badge: "실시간 분석",
      badgeClass: "text-purple-600 bg-purple-50"
    }
  ];

  return (
    <div id="metrics-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {metrics.map((m) => {
        const Icon = m.icon;
        return (
          <div
            key={m.id}
            id={m.id}
            className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start justify-between transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                {m.label}
              </p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {m.value}
                </h3>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm ${m.badgeClass}`}>
                  {m.badge}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                {m.sub}
              </p>
            </div>
            <div className={`p-2.5 rounded-lg ${m.bgColor} shrink-0`}>
              <Icon className={`w-4 h-4 ${m.iconColor}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
