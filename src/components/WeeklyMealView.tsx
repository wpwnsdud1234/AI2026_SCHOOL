import React, { useState, useEffect } from 'react';
import { SchoolInfo, ProcessedMeal } from '../types';
import { fetchMealData, processMealRow } from '../services/neisApi';
import { getWeekDates, formatDateToYmd, isSameDay, isToday } from '../utils/dateUtils';
import { Loader2, Calendar, Utensils, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

interface WeeklyMealViewProps {
  selectedDate: Date;
  school: SchoolInfo;
  onSelectDate: (date: Date) => void;
  userAllergies: number[];
}

interface DayMeals {
  date: Date;
  ymd: string;
  dayLabel: string; // "월", "화"...
  dateNumLabel: string; // "8/1"
  meals: ProcessedMeal[];
}

export const WeeklyMealView: React.FC<WeeklyMealViewProps> = ({
  selectedDate,
  school,
  onSelectDate,
  userAllergies,
}) => {
  const [weekMeals, setWeekMeals] = useState<DayMeals[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { monday, friday, allDays } = getWeekDates(selectedDate);

  useEffect(() => {
    let isMounted = true;
    const loadWeekMeals = async () => {
      setLoading(true);
      setError(null);

      const fromYmd = formatDateToYmd(monday);
      const toYmd = formatDateToYmd(friday);

      try {
        const rows = await fetchMealData(
          school.ATPT_OFCDC_SC_CODE,
          school.SD_SCHUL_CODE,
          fromYmd,
          toYmd
        );

        if (!isMounted) return;

        // Group rows by date (MLSV_YMD)
        const dayMap = new Map<string, ProcessedMeal[]>();
        for (const row of rows) {
          const ymd = row.MLSV_YMD;
          const processed = processMealRow(row);
          if (!dayMap.has(ymd)) {
            dayMap.set(ymd, []);
          }
          dayMap.get(ymd)!.push(processed);
        }

        const formattedDays: DayMeals[] = allDays.map((d) => {
          const ymd = formatDateToYmd(d);
          const krDays = ['일', '월', '화', '수', '목', '금', '토'];
          const dayLabel = krDays[d.getDay()];
          const dateNumLabel = `${d.getMonth() + 1}/${d.getDate()}`;
          const meals = dayMap.get(ymd) || [];

          // Sort meals by typeCode ("1" -> "2" -> "3")
          meals.sort((a, b) => parseInt(a.typeCode, 10) - parseInt(b.typeCode, 10));

          return {
            date: d,
            ymd,
            dayLabel,
            dateNumLabel,
            meals,
          };
        });

        setWeekMeals(formattedDays);
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || '주간 급식 정보를 가져오지 못했습니다.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadWeekMeals();

    return () => {
      isMounted = false;
    };
  }, [selectedDate, school]);

  const weekTitle = `${monday.getFullYear()}년 ${monday.getMonth() + 1}월 ${monday.getDate()}일 ~ ${friday.getMonth() + 1}월 ${friday.getDate()}일`;

  return (
    <div className="space-y-4">
      {/* Week Title & Nav */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-600" />
          <span>{weekTitle} 식단표</span>
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const prevWeek = new Date(selectedDate);
              prevWeek.setDate(prevWeek.getDate() - 7);
              onSelectDate(prevWeek);
            }}
            className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-700 transition-all"
            title="지난주"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              const nextWeek = new Date(selectedDate);
              nextWeek.setDate(nextWeek.getDate() + 7);
              onSelectDate(nextWeek);
            }}
            className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-700 transition-all"
            title="다음주"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading && (
        <div className="py-20 bg-white rounded-2xl border border-slate-200/80 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          <p className="text-sm font-medium">이번 주 급식 정보를 불러오고 있습니다...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {weekMeals.map((day) => {
            const isSelected = isSameDay(day.date, selectedDate);
            const isTodayDate = isToday(day.date);

            return (
              <div
                key={day.ymd}
                onClick={() => onSelectDate(day.date)}
                className={`cursor-pointer rounded-2xl border p-4 transition-all flex flex-col justify-between space-y-3 ${
                  isSelected
                    ? 'bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-400/30 shadow-md'
                    : isTodayDate
                    ? 'bg-amber-50/50 border-amber-300'
                    : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-base font-extrabold ${isTodayDate ? 'text-amber-700' : 'text-slate-800'}`}>
                      {day.dayLabel}요일
                    </span>
                    <span className="text-xs font-medium text-slate-500">({day.dateNumLabel})</span>
                  </div>
                  {isTodayDate && (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold">
                      오늘
                    </span>
                  )}
                </div>

                {/* Meals */}
                <div className="space-y-3 flex-1">
                  {day.meals.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      급식 정보 없음
                    </div>
                  ) : (
                    day.meals.map((meal) => (
                      <div key={meal.typeCode} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                          <span className={meal.typeCode === '1' ? 'text-amber-600' : meal.typeCode === '2' ? 'text-emerald-600' : 'text-indigo-600'}>
                            [{meal.typeName}]
                          </span>
                          {meal.calorie && <span className="text-[10px] text-slate-400 font-normal">{meal.calorie}</span>}
                        </div>
                        <ul className="text-xs text-slate-700 space-y-0.5 pl-1 border-l-2 border-slate-100">
                          {meal.dishes.map((dish, i) => {
                            const hasWarn = dish.allergies.some((a) => userAllergies.includes(a));
                            return (
                              <li key={i} className={`truncate ${hasWarn ? 'text-rose-600 font-bold' : ''}`}>
                                • {dish.name}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))
                  )}
                </div>

                {/* View details prompt */}
                <div className="pt-2 text-center text-[11px] font-semibold text-emerald-700 hover:underline">
                  상세 보기 →
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
