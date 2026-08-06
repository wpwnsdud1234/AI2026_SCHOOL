import React from 'react';
import { SchoolInfo } from '../types';
import { Utensils, School, ShieldAlert, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentSchool: SchoolInfo;
  onOpenSchoolSearch: () => void;
  onOpenAllergyGuide: () => void;
  userAllergyCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentSchool,
  onOpenSchoolSearch,
  onOpenAllergyGuide,
  userAllergyCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl shadow-md shadow-emerald-500/20">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">학교 급식 식단표</h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                <Sparkles className="w-3 h-3 text-emerald-500" />
                NEIS OpenAPI
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              날짜별 맞춤 급식 메뉴 & 영양 성분 정보
            </p>
          </div>
        </div>

        {/* School Selector & Allergy Settings Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* School Selector Button */}
          <button
            onClick={onOpenSchoolSearch}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200/90 hover:bg-slate-100 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-800 transition-all shadow-2xs"
            title="학교 변경하기"
          >
            <School className="w-4 h-4 text-emerald-600" />
            <span className="truncate max-w-[160px] sm:max-w-[200px]">{currentSchool.SCHUL_NM}</span>
            <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-md font-medium">
              변경
            </span>
          </button>

          {/* Allergy Filter Button */}
          <button
            onClick={onOpenAllergyGuide}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-2xs ${
              userAllergyCount > 0
                ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                : 'bg-slate-50 border-slate-200/90 text-slate-700 hover:bg-slate-100'
            }`}
            title="알레르기 정보 및 설정"
          >
            <ShieldAlert className={`w-4 h-4 ${userAllergyCount > 0 ? 'text-rose-600' : 'text-slate-500'}`} />
            <span>알레르기</span>
            {userAllergyCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-600 text-white">
                {userAllergyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
