import React, { useState, useEffect } from 'react';
import { SchoolInfo, DEFAULT_SCHOOL } from '../types';
import { searchSchools } from '../services/neisApi';
import { Search, School, MapPin, X, Loader2, RotateCcw, Check } from 'lucide-react';

interface SchoolSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSchool: SchoolInfo;
  onSelectSchool: (school: SchoolInfo) => void;
}

export const SchoolSearchModal: React.FC<SchoolSearchModalProps> = ({
  isOpen,
  onClose,
  currentSchool,
  onSelectSchool,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SchoolInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setSearched(false);
    }
  }, [isOpen]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() || query.trim().length < 2) return;

    setLoading(true);
    setSearched(true);
    try {
      const schools = await searchSchools(query);
      setResults(schools);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <School className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">학교 검색</h3>
              <p className="text-xs text-slate-500">전국 초·중·고등학교 급식 정보를 검색하세요</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-full transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Form */}
        <div className="p-6 border-b border-slate-100 bg-white">
          <form onSubmit={handleSearch} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="학교 이름 입력 (예: 부산소프트웨어마이스터고)"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={loading || query.trim().length < 2}
              className="px-4 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs flex items-center gap-1.5 shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : '검색'}
            </button>
          </form>

          {/* Quick Default Reset */}
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-500">현재 학교: <strong className="text-slate-700">{currentSchool.SCHUL_NM}</strong></span>
            {currentSchool.SD_SCHUL_CODE !== DEFAULT_SCHOOL.SD_SCHUL_CODE && (
              <button
                onClick={() => {
                  onSelectSchool(DEFAULT_SCHOOL);
                  onClose();
                }}
                className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                기본 학교로 초기화
              </button>
            )}
          </div>
        </div>

        {/* Results list */}
        <div className="p-6 overflow-y-auto space-y-2 flex-1">
          {loading && (
            <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
              <span className="text-sm font-medium">학교 정보를 불러오는 중...</span>
            </div>
          )}

          {!loading && searched && results.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              <p className="font-medium text-slate-700">검색 결과가 없습니다.</p>
              <p className="text-xs mt-1 text-slate-400">학교 이름을 다시 확인 후 검색해 주세요.</p>
            </div>
          )}

          {!loading && !searched && (
            <div className="py-8 text-center text-slate-400">
              <School className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-sm">검색창에 학교 이름을 2자 이상 입력해 주세요.</p>
            </div>
          )}

          {!loading && results.map((school) => {
            const isSelected = school.SD_SCHUL_CODE === currentSchool.SD_SCHUL_CODE;
            return (
              <button
                key={`${school.ATPT_OFCDC_SC_CODE}-${school.SD_SCHUL_CODE}`}
                onClick={() => {
                  onSelectSchool(school);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-xs'
                    : 'bg-white border-slate-150 hover:border-emerald-200 hover:bg-slate-50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-800">{school.SCHUL_NM}</span>
                    {school.SCHUL_KND_SC_NM && (
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-semibold">
                        {school.SCHUL_KND_SC_NM}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="font-medium text-emerald-700">{school.ATPT_OFCDC_SC_NM}</span>
                    {school.ORG_RDNMA && (
                      <span className="flex items-center gap-1 text-slate-400 truncate max-w-[200px]">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {school.ORG_RDNMA}
                      </span>
                    )}
                  </div>
                </div>
                {isSelected && <Check className="w-5 h-5 text-emerald-600 shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
