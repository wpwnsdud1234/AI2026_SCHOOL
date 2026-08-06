import React from 'react';
import {
  formatDateFullKorean,
  formatDateToIso,
  isToday,
  addDays,
} from '../utils/dateUtils';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, CalendarDays, LayoutList, CalendarRange } from 'lucide-react';

export type ViewMode = 'daily' | 'weekly' | 'monthly';

interface DatePickerBarProps {
  selectedDate: Date;
  onDateChange: (newDate: Date) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export const DatePickerBar: React.FC<DatePickerBarProps> = ({
  selectedDate,
  onDateChange,
  viewMode,
  onViewModeChange,
}) => {
  const isSelectedToday = isToday(selectedDate);
  const isoDateStr = formatDateToIso(selectedDate);

  const handlePrevDay = () => onDateChange(addDays(selectedDate, -1));
  const handleNextDay = () => onDateChange(addDays(selectedDate, 1));
  const handleToday = () => onDateChange(new Date());

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      const [y, m, d] = e.target.value.split('-').map((v) => parseInt(v, 10));
      if (y && m && d) {
        onDateChange(new Date(y, m - 1, d));
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 space-y-4">
      {/* Top Row: Date Navigation & Input */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Date Stepper Controls */}
        <div className="flex items-center gap-2">
          {/* Today Button */}
          <button
            onClick={handleToday}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border shadow-2xs ${
              isSelectedToday
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-emerald-600/20'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            오늘
          </button>

          {/* Stepper Group */}
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1 shadow-2xs">
            <button
              onClick={handlePrevDay}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-all"
              aria-label="이전날"
              title="이전날"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            {/* Native Date Picker trigger */}
            <label className="relative flex items-center gap-2 px-3 py-1 cursor-pointer hover:bg-white rounded-lg transition-all group">
              <CalendarIcon className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-bold text-slate-800 tracking-tight">
                {formatDateFullKorean(selectedDate)}
              </span>
              <input
                type="date"
                value={isoDateStr}
                onChange={handleInputChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
            </label>

            <button
              onClick={handleNextDay}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-all"
              aria-label="다음날"
              title="다음날"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/70 self-start md:self-auto">
          <button
            onClick={() => onViewModeChange('daily')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'daily'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" />
            일간 식단
          </button>
          <button
            onClick={() => onViewModeChange('weekly')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'weekly'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            주간 식단
          </button>
          <button
            onClick={() => onViewModeChange('monthly')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'monthly'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            월간 달력
          </button>
        </div>
      </div>
    </div>
  );
};
