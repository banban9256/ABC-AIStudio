import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Book } from '../types';

interface PriceChartProps {
  books: Book[];
  onPriceRangeSelect?: (rangeLabel: string | null) => void;
  selectedPriceRange: string | null;
}

export default function PriceChart({ books, onPriceRangeSelect, selectedPriceRange }: PriceChartProps) {
  // Categorize prices
  // 1. < 20,000원 (실속형)
  // 2. 20,000원 ~ 25,000원 (표준형)
  // 3. 25,000원 ~ 30,000원 (전문가형)
  // 4. 30,000원 이상 (프로페셔널)

  const ranges = [
    { label: '2만원 미만 (실속형)', min: 0, max: 19999, count: 0, color: '#3b82f6' },
    { label: '2만원 ~ 2.5만원 (표준형)', min: 20000, max: 24999, count: 0, color: '#1d4ed8' },
    { label: '2.5만원 ~ 3만원 (고급형)', min: 25000, max: 29999, count: 0, color: '#0284c7' },
    { label: '3만원 이상 (전문가형)', min: 30000, max: 999999, count: 0, color: '#0f766e' }
  ];

  books.forEach(book => {
    const price = book.price;
    for (const r of ranges) {
      if (price >= r.min && price <= r.max) {
        r.count++;
        break;
      }
    }
  });

  const chartData = ranges.map(r => ({
    name: r.label,
    value: r.count,
    color: r.color
  })).filter(r => r.value > 0);

  return (
    <div id="price-chart-card" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm h-full flex flex-col">
      <div className="mb-4">
        <h4 className="font-bold text-slate-900 text-sm tracking-tight">도서 가격대 분포</h4>
        <p className="text-xs text-slate-500">가격 세그먼트별 도서 구성 현황</p>
      </div>

      <div className="flex-1 h-64 min-h-[250px] w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
              onClick={(data) => {
                if (onPriceRangeSelect) {
                  const nameStr = data?.name ? String(data.name) : null;
                  onPriceRangeSelect(selectedPriceRange === nameStr ? null : nameStr);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              {chartData.map((entry, index) => {
                const isSelected = selectedPriceRange === entry.name;
                const isAnySelected = selectedPriceRange !== null;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    style={{
                      transition: 'all 0.3s ease',
                      opacity: isAnySelected && !isSelected ? 0.3 : 1,
                      transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                      transformOrigin: 'center'
                    }}
                  />
                );
              })}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0];
                  return (
                    <div className="bg-slate-900 text-white px-3 py-2 rounded-lg text-xs shadow-md border border-slate-800">
                      <p className="font-semibold">{data.name}</p>
                      <p className="text-slate-300 mt-0.5">도서 수: <span className="text-white font-bold">{data.value}권 ({Math.round(((data.value as number) / books.length) * 100)}%)</span></p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconSize={10}
              iconType="circle"
              formatter={(value) => <span className="text-xs text-gray-600 font-medium">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 text-[10px] text-gray-500 text-center">
        * 색상 영역을 클릭하면 해당 가격대의 도서만 필터링됩니다.
      </div>
    </div>
  );
}
