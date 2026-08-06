import React, { useState, useEffect } from 'react';
import { SchoolInfo, ProcessedMeal } from '../types';
import { fetchMealData, processMealRow } from '../services/neisApi';
import { formatDateToYmd, isSameDay, isToday } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Loader2, Utensils } from 'lucide-react';

interface MonthlyCalendarViewProps {
  selectedDate: Date;
  school: SchoolInfo;
  onSelectDate: (date: Date) => void;
  onViewModeChange: (mode: 'daily' | 'weekly' | 'monthly') => void;
}

export const MonthlyCalendarView: React.FC<MonthlyCalendarViewProps> = ({
  selectedDate,
  school,
  onSelectDate,
  onViewModeChange,
}) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const [monthMealMap, setMonthMealMap] = useState<Map<string, ProcessedMeal[]>>(new Map());
  const [loading, setLoading] = useState(false);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth(); // 0-indexed

  // Fetch meals for the whole month
  useEffect(() => {
    let isMounted = true;
    const loadMonthMeals = async () => {
      setLoading(true);

      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      const fromYmd = formatDateToYmd(firstDay);
      const toYmd = formatDateToYmd(lastDay);

      try {
        const rows = await fetchMealData(
          school.ATPT_OFCDC_SC_CODE,
          school.SD_SCHUL_CODE,
          fromYmd,
          toYmd
        );

        if (!isMounted) return;

        const map = new Map<string, ProcessedMeal[]>();
        for (const row of rows) {
          const ymd = row.MLSV_YMD;
          const processed = processMealRow(row);
          if (!map.has(ymd)) {
            map.set(ymd, []);
          }
          map.get(ymd)!.push(processed);
        }

        setMonthMealMap(map);
      } catch (err) {
        console.error('Month meals fetch error:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadMonthMeals();

    return () => {
      isMounted = false;
    };
  }, [year, month, school]);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  // Build grid calendar days
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sun
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays: (Date | null)[] = [];
  // Pad blank spaces for days before 1st of month
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null);
  }
  // Month days
  for (let d = 1; d <= totalDaysInMonth; d++) {
    calendarDays.push(new Date(year, month, d));
  }

  const dayHeaders = ['일', '월', '화', '수', '목', '금', '토'];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
      {/* Month Navigation Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-extrabold text-slate-800">
            {year}년 {month + 1}월 달력
          </h2>
          {loading && <Loader2 className="w-4 h-4 animate-spin text-emerald-600 ml-2" />}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-700 transition-all"
            title="이전달"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setCurrentMonth(new Date())}
            className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all"
          >
            이번달
          </button>
          <button
            onClick={handleNextMonth}
            className="p-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-700 transition-all"
            title="다음달"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Days of week header */}
      <div className="grid grid-cols-7 text-center font-bold text-xs text-slate-500 pb-2 border-b border-slate-100">
        {dayHeaders.map((dh, i) => (
          <div key={dh} className={i === 0 ? 'text-rose-500' : i === 6 ? 'text-blue-500' : ''}>
            {dh}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {calendarDays.map((dateObj, idx) => {
          if (!dateObj) {
            return <div key={`empty-${idx}`} className="h-20 sm:h-24 bg-slate-50/40 rounded-xl border border-transparent" />;
          }

          const ymd = formatDateToYmd(dateObj);
          const dayMeals = monthMealMap.get(ymd) || [];
          const isSelected = isSameDay(dateObj, selectedDate);
          const isTodayDate = isToday(dateObj);
          const isSun = dateObj.getDay() === 0;
          const isSat = dateObj.getDay() === 6;

          return (
            <div
              key={ymd}
              onClick={() => {
                onSelectDate(dateObj);
                onViewModeChange('daily');
              }}
              className={`h-20 sm:h-24 p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between overflow-hidden group ${
                isSelected
                  ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-400/40 shadow-xs'
                  : isTodayDate
                  ? 'bg-amber-50/60 border-amber-300'
                  : 'bg-white border-slate-150 hover:border-emerald-300 hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-extrabold ${
                    isTodayDate
                      ? 'w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[11px]'
                      : isSun
                      ? 'text-rose-600'
                      : isSat
                      ? 'text-blue-600'
                      : 'text-slate-800'
                  }`}
                >
                  {dateObj.getDate()}
                </span>
                {dayMeals.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" title="급식 제공" />
                )}
              </div>

              {/* Meal preview badges */}
              <div className="space-y-0.5 my-auto">
                {dayMeals.map((m) => (
                  <div
                    key={m.typeCode}
                    className="text-[9px] sm:text-[10px] font-medium truncate px-1 py-0.2 rounded bg-slate-100 text-slate-700 group-hover:bg-emerald-100 group-hover:text-emerald-900 transition-colors"
                  >
                    <span className="font-bold">{m.typeName.slice(0, 1)}:</span> {m.dishes[0]?.name || '식단'}
                  </div>
                ))}

                {dayMeals.length === 0 && !isSun && !isSat && (
                  <div className="text-[10px] text-slate-300 text-center py-1">
                    식단 없음
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
