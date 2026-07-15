import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell
} from 'recharts';
import { Book } from '../types';

interface PublisherChartProps {
  books: Book[];
  onPublisherSelect?: (publisher: string | null) => void;
  selectedPublisher: string | null;
}

export default function PublisherChart({ books, onPublisherSelect, selectedPublisher }: PublisherChartProps) {
  // Aggregate data
  const publisherCounts = books.reduce((acc, book) => {
    acc[book.publisher] = (acc[book.publisher] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Format for Recharts, sorted by count descending
  const chartData = Object.entries(publisherCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const colors = [
    '#2563eb', // blue-600
    '#1d4ed8', // blue-700
    '#0284c7', // sky-600
    '#0369a1', // sky-700
    '#4f46e5', // indigo-600
    '#4338ca', // indigo-700
    '#0e7490', // cyan-700
    '#0f766e', // teal-700
  ];

  return (
    <div id="publisher-chart-card" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm h-full flex flex-col">
      <div className="mb-4">
        <h4 className="font-bold text-slate-900 text-sm tracking-tight flex items-center justify-between">
          <span>출판사별 점유율</span>
          <span className="text-[10px] text-slate-400 font-semibold">최근 동기화 기준</span>
        </h4>
        <p className="text-xs text-slate-500">도서 유통 규모가 가장 큰 주요 출판사 순위</p>
      </div>

      <div className="flex-1 h-64 min-h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
            />
            <YAxis
              dataKey="name"
              type="category"
              tickLine={false}
              axisLine={false}
              width={100}
              tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
            />
            <Tooltip
              cursor={{ fill: '#f8fafc' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-900 text-white px-3 py-2 rounded-lg text-xs shadow-md border border-slate-800">
                      <p className="font-semibold">{data.name}</p>
                      <p className="text-slate-300 mt-0.5">보유 도서: <span className="text-white font-bold">{data.value}권</span></p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="value"
              radius={[0, 4, 4, 0]}
              barSize={18}
              onClick={(data) => {
                if (onPublisherSelect) {
                  onPublisherSelect(selectedPublisher === data.name ? null : data.name);
                }
              }}
              className="cursor-pointer"
            >
              {chartData.map((entry, index) => {
                const isSelected = selectedPublisher === entry.name;
                const isAnySelected = selectedPublisher !== null;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={isAnySelected ? (isSelected ? colors[index % colors.length] : '#cbd5e1') : colors[index % colors.length]}
                    style={{
                      transition: 'all 0.3s ease',
                      opacity: isAnySelected && !isSelected ? 0.4 : 1,
                    }}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 text-[10px] text-gray-500 text-center">
        * 막대를 클릭하면 해당 출판사의 도서만 필터링됩니다.
      </div>
    </div>
  );
}
