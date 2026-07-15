import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, ChevronDown, Sparkles, X, Info, Tag, ExternalLink } from 'lucide-react';
import { Book } from '../types';

interface BookTableProps {
  books: Book[];
  selectedPublisher: string | null;
  setSelectedPublisher: (pub: string | null) => void;
  selectedPriceRange: string | null;
  setSelectedPriceRange: (range: string | null) => void;
  onAskChatbot: (bookTitle: string) => void;
}

export default function BookTable({
  books,
  selectedPublisher,
  setSelectedPublisher,
  selectedPriceRange,
  setSelectedPriceRange,
  onAskChatbot
}: BookTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'title' | 'priceAsc' | 'priceDesc' | 'publisher'>('title');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    books.forEach(b => b.tags.forEach(t => tagsSet.add(t)));
    return Array.from(tagsSet).slice(0, 12); // top 12 tags for UI simplicity
  }, [books]);

  // Handle Filtering
  const filteredBooks = useMemo(() => {
    return books.filter(book => {
      // 1. Search term match
      const s = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm ||
        book.title.toLowerCase().includes(s) ||
        book.author.toLowerCase().includes(s) ||
        book.publisher.toLowerCase().includes(s) ||
        book.tags.some(t => t.toLowerCase().includes(s));

      // 2. Publisher filter (from bar chart)
      const matchesPublisher = !selectedPublisher || book.publisher === selectedPublisher;

      // 3. Price range filter (from donut chart)
      let matchesPriceRange = true;
      if (selectedPriceRange) {
        const price = book.price;
        if (selectedPriceRange.includes('2만원 미만')) {
          matchesPriceRange = price < 20000;
        } else if (selectedPriceRange.includes('2만원 ~ 2.5만원')) {
          matchesPriceRange = price >= 20000 && price < 25000;
        } else if (selectedPriceRange.includes('2.5만원 ~ 3만원')) {
          matchesPriceRange = price >= 25000 && price < 30000;
        } else if (selectedPriceRange.includes('3만원 이상')) {
          matchesPriceRange = price >= 30000;
        }
      }

      // 4. Selected Tag filter (from tag chips)
      const matchesTag = !selectedTag || book.tags.includes(selectedTag);

      return matchesSearch && matchesPublisher && matchesPriceRange && matchesTag;
    });
  }, [books, searchTerm, selectedPublisher, selectedPriceRange, selectedTag]);

  // Handle Sorting
  const sortedBooks = useMemo(() => {
    const sorted = [...filteredBooks];
    if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title, 'ko'));
    } else if (sortBy === 'priceAsc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'publisher') {
      sorted.sort((a, b) => a.publisher.localeCompare(b.publisher, 'ko'));
    }
    return sorted;
  }, [filteredBooks, sortBy]);

  // Reset all filters helper
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedPublisher(null);
    setSelectedPriceRange(null);
    setSelectedTag(null);
  };

  const hasActiveFilters = searchTerm || selectedPublisher || selectedPriceRange || selectedTag;

  return (
    <div id="book-directory-section" className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">도서 종합 디렉토리</h3>
          <p className="text-xs text-slate-500">인증 도서 {filteredBooks.length}개 검색됨 (전체 {books.length}개)</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="도서명, 저자, 출판사 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors bg-slate-50/50"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="appearance-none bg-slate-50/50 pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="title">도서명 순</option>
              <option value="priceAsc">낮은 가격 순</option>
              <option value="priceDesc">높은 가격 순</option>
              <option value="publisher">출판사 순</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Active Filter Badges */}
      {hasActiveFilters && (
        <div id="filter-badges-container" className="flex flex-wrap items-center gap-2 mb-4 p-2.5 bg-slate-100/70 rounded-lg border border-slate-200/50">
          <span className="text-[11px] font-bold text-slate-500 mr-1 flex items-center">
            <SlidersHorizontal className="w-3 h-3 mr-1" /> 활성 필터:
          </span>
          {searchTerm && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-bold text-slate-700 shadow-2xs">
              검색: "{searchTerm}"
              <X className="w-3 h-3 cursor-pointer text-slate-400 hover:text-slate-600" onClick={() => setSearchTerm('')} />
            </span>
          )}
          {selectedPublisher && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 border border-blue-100 rounded-md text-[11px] font-bold text-blue-700 shadow-2xs">
              출판사: {selectedPublisher}
              <X className="w-3 h-3 cursor-pointer text-blue-400 hover:text-blue-600" onClick={() => setSelectedPublisher(null)} />
            </span>
          )}
          {selectedPriceRange && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-sky-50 border border-sky-100 rounded-md text-[11px] font-bold text-sky-700 shadow-2xs">
              가격대: {selectedPriceRange}
              <X className="w-3 h-3 cursor-pointer text-sky-400 hover:text-sky-600" onClick={() => setSelectedPriceRange(null)} />
            </span>
          )}
          {selectedTag && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 border border-indigo-100 rounded-md text-[11px] font-bold text-indigo-700 shadow-2xs">
              태그: #{selectedTag}
              <X className="w-3 h-3 cursor-pointer text-indigo-400 hover:text-indigo-600" onClick={() => setSelectedTag(null)} />
            </span>
          )}
          <button
            onClick={handleResetFilters}
            className="text-[11px] font-bold text-red-600 hover:text-red-700 underline underline-offset-2 ml-auto cursor-pointer"
          >
            초기화
          </button>
        </div>
      )}

      {/* Quick Tag Filtering Chips */}
      <div id="quick-tags" className="mb-6">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
          인기 키워드 필터
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedTag(null)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              selectedTag === null
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            전체 태그
          </button>
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${
                tag === selectedTag
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Tag className="w-3 h-3 opacity-60 text-slate-400" />
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Book List Table / Grid */}
      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="px-5 py-3.5">도서명</th>
              <th className="px-5 py-3.5">저자</th>
              <th className="px-5 py-3.5">출판사</th>
              <th className="px-5 py-3.5 text-right">가격</th>
              <th className="px-5 py-3.5">태그</th>
              <th className="px-5 py-3.5 text-center">액션</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white font-medium text-slate-700">
            {sortedBooks.length > 0 ? (
              sortedBooks.map(book => (
                <tr
                  key={book.id}
                  id={`book-row-${book.id}`}
                  onClick={() => setSelectedBook(book)}
                  className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <td className="px-5 py-4">
                    <span className="font-bold text-slate-900 line-clamp-1 hover:text-blue-600 transition-colors">
                      {book.title}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500 whitespace-nowrap">{book.author}</td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="inline-block px-2.5 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded text-[10px]">
                      {book.publisher}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right font-bold text-slate-900 whitespace-nowrap">
                    {book.priceString}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {book.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-sm">
                          #{tag}
                        </span>
                      ))}
                      {book.tags.length > 3 && (
                        <span className="text-[9px] font-bold text-slate-400 align-middle">
                          +{book.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onAskChatbot(book.title)}
                      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-bold text-[11px] border border-blue-100 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                    >
                      <Sparkles className="w-3 h-3" />
                      추천챗봇 질의
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center py-12 text-slate-400">
                  <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="font-semibold text-sm">해당 필터 조건에 맞는 도서가 없습니다.</p>
                  <p className="text-xs mt-1">다른 검색어 혹은 필터 조건으로 검색해 보세요.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Book Detailed Modal */}
      {selectedBook && (
        <div id="book-detail-modal" className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full overflow-hidden shadow-2xl relative animate-scale-up">
            {/* Modal Header */}
            <div className="bg-slate-900 p-6 text-white relative">
              <button
                onClick={() => setSelectedBook(null)}
                className="absolute right-4 top-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">
                {selectedBook.publisher} 출판사
              </span>
              <h4 className="text-lg font-bold mt-1 text-white pr-6 leading-snug">
                {selectedBook.title}
              </h4>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">저자</span>
                  <span className="text-sm font-semibold text-slate-800">{selectedBook.author}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">도서 정가</span>
                  <span className="text-sm font-bold text-blue-600">{selectedBook.priceString}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">도서 주요 키워드</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedBook.tags.map(tag => (
                    <span key={tag} className="text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-md">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">AI 사서의 추천 팁</span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  이 책은 <strong className="text-slate-800">{selectedBook.tags.slice(0, 2).join(", ")}</strong> 등의 지식 습득에 최적화된 도서입니다. 저렴한 가격에 탄탄한 실무 지식을 습득하고 싶은 분들께 사서가 적극 추천해 드립니다.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center gap-3">
              <button
                onClick={() => setSelectedBook(null)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 font-semibold rounded-lg text-xs hover:bg-slate-100 transition-colors cursor-pointer text-center"
              >
                닫기
              </button>
              <button
                onClick={() => {
                  onAskChatbot(selectedBook.title);
                  setSelectedBook(null);
                }}
                className="flex-1 py-2.5 bg-blue-600 text-white font-bold rounded-lg text-xs hover:bg-blue-700 shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                이 책에 대해 질문하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
