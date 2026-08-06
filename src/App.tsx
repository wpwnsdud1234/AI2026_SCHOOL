import React, { useState, useEffect } from 'react';
import { SchoolInfo, DEFAULT_SCHOOL, ProcessedMeal } from './types';
import { fetchMealData, processMealRow } from './services/neisApi';
import { formatDateToYmd, formatDateFullKorean, isWeekend, isToday } from './utils/dateUtils';
import { Header } from './components/Header';
import { DatePickerBar, ViewMode } from './components/DatePickerBar';
import { MealCard } from './components/MealCard';
import { WeeklyMealView } from './components/WeeklyMealView';
import { MonthlyCalendarView } from './components/MonthlyCalendarView';
import { SchoolSearchModal } from './components/SchoolSearchModal';
import { AllergyGuideModal } from './components/AllergyGuideModal';
import { VercelNoticeFooter } from './components/VercelNoticeFooter';
import { Loader2, Utensils, AlertCircle, RefreshCw, CalendarOff, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';

export default function App() {
  // School state (persisted in localStorage)
  const [currentSchool, setCurrentSchool] = useState<SchoolInfo>(() => {
    try {
      const saved = localStorage.getItem('neis_selected_school');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_SCHOOL;
  });

  // Selected date state (default: today or 20260801 if query param specified)
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    // Check if query param exists in URL e.g. MLSV_YMD=20260801
    const params = new URLSearchParams(window.location.search);
    const ymdParam = params.get('MLSV_YMD');
    if (ymdParam && ymdParam.length === 8) {
      const y = parseInt(ymdParam.substring(0, 4), 10);
      const m = parseInt(ymdParam.substring(4, 6), 10) - 1;
      const d = parseInt(ymdParam.substring(6, 8), 10);
      return new Date(y, m, d);
    }
    return new Date();
  });

  // User personal allergies (persisted in localStorage)
  const [userAllergies, setUserAllergies] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('neis_user_allergies');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // View mode: daily, weekly, monthly
  const [viewMode, setViewMode] = useState<ViewMode>('daily');

  // Daily Meal data state
  const [meals, setMeals] = useState<ProcessedMeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isSchoolSearchOpen, setIsSchoolSearchOpen] = useState(false);
  const [isAllergyGuideOpen, setIsAllergyGuideOpen] = useState(false);

  // Persist school changes
  const handleSelectSchool = (school: SchoolInfo) => {
    setCurrentSchool(school);
    try {
      localStorage.setItem('neis_selected_school', JSON.stringify(school));
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle user allergy selection
  const handleToggleUserAllergy = (num: number) => {
    setUserAllergies((prev) => {
      const updated = prev.includes(num) ? prev.filter((a) => a !== num) : [...prev, num];
      try {
        localStorage.setItem('neis_user_allergies', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleClearUserAllergies = () => {
    setUserAllergies([]);
    try {
      localStorage.setItem('neis_user_allergies', JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch daily meal data
  const loadDailyMeals = async () => {
    setLoading(true);
    setError(null);

    const dateYmd = formatDateToYmd(selectedDate);

    try {
      const rows = await fetchMealData(
        currentSchool.ATPT_OFCDC_SC_CODE,
        currentSchool.SD_SCHUL_CODE,
        dateYmd
      );

      const processed = rows.map(processMealRow);
      // Sort by typeCode ("1" -> "2" -> "3")
      processed.sort((a, b) => parseInt(a.typeCode, 10) - parseInt(b.typeCode, 10));
      setMeals(processed);
    } catch (err: any) {
      console.error(err);
      setError(err.message || '급식 정보를 불러오는 중 오류가 발생했습니다.');
      setMeals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (viewMode === 'daily') {
      loadDailyMeals();
    }
  }, [selectedDate, currentSchool, viewMode]);

  // Total daily calories summary
  const totalCalories = meals.reduce((acc, curr) => {
    if (curr.calorie) {
      const num = parseFloat(curr.calorie.replace(/[^0-9.]/g, ''));
      if (!isNaN(num)) return acc + num;
    }
    return acc;
  }, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
      {/* App Header */}
      <Header
        currentSchool={currentSchool}
        onOpenSchoolSearch={() => setIsSchoolSearchOpen(true)}
        onOpenAllergyGuide={() => setIsAllergyGuideOpen(true)}
        userAllergyCount={userAllergies.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Date Selector & View Mode Controller */}
        <DatePickerBar
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* View Mode Router */}

        {/* 1. DAILY VIEW */}
        {viewMode === 'daily' && (
          <div className="space-y-6">
            {/* Daily Header Summary Banner */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                  {currentSchool.SCHUL_NM}
                </span>
                <h2 className="text-lg font-extrabold text-slate-800 tracking-tight">
                  {formatDateFullKorean(selectedDate)} 급식 식단
                </h2>
              </div>

              {meals.length > 0 && (
                <div className="flex items-center gap-3 text-xs bg-slate-50 border border-slate-200/80 px-3.5 py-2 rounded-xl">
                  <span className="text-slate-500">
                    제공 식단: <strong className="text-slate-800 font-bold">{meals.length}끼</strong>
                  </span>
                  {totalCalories > 0 && (
                    <>
                      <span className="text-slate-300">|</span>
                      <span className="text-slate-500">
                        총 칼로리: <strong className="text-emerald-700 font-bold">{totalCalories.toFixed(1)} Kcal</strong>
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="py-24 bg-white rounded-2xl border border-slate-200/80 flex flex-col items-center justify-center gap-3 text-slate-500 shadow-2xs">
                <Loader2 className="w-9 h-9 animate-spin text-emerald-600" />
                <p className="text-sm font-semibold text-slate-700">급식 데이터를 가져오는 중입니다...</p>
                <p className="text-xs text-slate-400">NEIS OpenAPI 데이터 수신 중</p>
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="p-8 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
                <h3 className="text-base font-bold text-rose-900">식단 정보를 불러오지 못했습니다</h3>
                <p className="text-xs text-rose-700 max-w-md mx-auto">{error}</p>
                <button
                  onClick={loadDailyMeals}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition-colors shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  다시 시도
                </button>
              </div>
            )}

            {/* Empty State (No meal registered for date e.g. Weekend or Holiday) */}
            {!loading && !error && meals.length === 0 && (
              <div className="py-16 px-6 bg-white rounded-2xl border border-slate-200/80 text-center space-y-4 shadow-2xs">
                <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
                  <CalendarOff className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-800">
                    선택하신 날짜에 등록된 급식 정보가 없습니다.
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {isWeekend(selectedDate)
                      ? '주말(토·일요일)에는 급식이 제공되지 않거나 NEIS에 등록되지 않습니다.'
                      : '휴업일, 재량휴업일, 또는 방학 기간일 수 있습니다.'}
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      const prev = new Date(selectedDate);
                      prev.setDate(prev.getDate() - 1);
                      setSelectedDate(prev);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    이전날 보기
                  </button>
                  <button
                    onClick={() => {
                      const next = new Date(selectedDate);
                      next.setDate(next.getDate() + 1);
                      setSelectedDate(next);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all"
                  >
                    다음날 보기
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Meal Cards Grid */}
            {!loading && !error && meals.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {meals.map((meal) => (
                  <MealCard
                    key={meal.typeCode}
                    meal={meal}
                    userAllergies={userAllergies}
                    onOpenAllergyGuide={() => setIsAllergyGuideOpen(true)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. WEEKLY VIEW */}
        {viewMode === 'weekly' && (
          <WeeklyMealView
            selectedDate={selectedDate}
            school={currentSchool}
            onSelectDate={(d) => {
              setSelectedDate(d);
              setViewMode('daily');
            }}
            userAllergies={userAllergies}
          />
        )}

        {/* 3. MONTHLY VIEW */}
        {viewMode === 'monthly' && (
          <MonthlyCalendarView
            selectedDate={selectedDate}
            school={currentSchool}
            onSelectDate={setSelectedDate}
            onViewModeChange={setViewMode}
          />
        )}
      </main>

      {/* Footer */}
      <VercelNoticeFooter currentSchool={currentSchool} />

      {/* School Search Modal */}
      <SchoolSearchModal
        isOpen={isSchoolSearchOpen}
        onClose={() => setIsSchoolSearchOpen(false)}
        currentSchool={currentSchool}
        onSelectSchool={handleSelectSchool}
      />

      {/* Allergy Guide Modal */}
      <AllergyGuideModal
        isOpen={isAllergyGuideOpen}
        onClose={() => setIsAllergyGuideOpen(false)}
        userAllergies={userAllergies}
        onToggleUserAllergy={handleToggleUserAllergy}
        onClearUserAllergies={handleClearUserAllergies}
      />
    </div>
  );
}
