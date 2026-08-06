import React, { useState } from 'react';
import { ProcessedMeal, ALLERGY_MAP } from '../types';
import { Sun, Sunset, Moon, Flame, Copy, Check, ChevronDown, ChevronUp, AlertCircle, Info } from 'lucide-react';

interface MealCardProps {
  meal: ProcessedMeal;
  userAllergies: number[];
  onOpenAllergyGuide: () => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  meal,
  userAllergies,
  onOpenAllergyGuide,
}) => {
  const [copied, setCopied] = useState(false);
  const [showNutrients, setShowNutrients] = useState(false);
  const [showOrigins, setShowOrigins] = useState(false);

  // Styling by Meal Type Code
  const getMealStyle = () => {
    switch (meal.typeCode) {
      case '1': // 조식
        return {
          headerBg: 'bg-amber-50 text-amber-900 border-amber-200/80',
          badgeBg: 'bg-amber-500 text-white',
          accentColor: 'text-amber-600',
          icon: <Sun className="w-5 h-5 text-amber-500" />,
        };
      case '2': // 중식
        return {
          headerBg: 'bg-emerald-50 text-emerald-900 border-emerald-200/80',
          badgeBg: 'bg-emerald-600 text-white',
          accentColor: 'text-emerald-600',
          icon: <Sun className="w-5 h-5 text-emerald-600" />,
        };
      case '3': // 석식
        return {
          headerBg: 'bg-indigo-50 text-indigo-900 border-indigo-200/80',
          badgeBg: 'bg-indigo-600 text-white',
          accentColor: 'text-indigo-600',
          icon: <Moon className="w-5 h-5 text-indigo-500" />,
        };
      default:
        return {
          headerBg: 'bg-slate-50 text-slate-900 border-slate-200',
          badgeBg: 'bg-slate-700 text-white',
          accentColor: 'text-slate-600',
          icon: <Sunset className="w-5 h-5 text-slate-500" />,
        };
    }
  };

  const style = getMealStyle();

  // Check if any dish contains user's set allergies
  const dishAllergyWarnings = meal.dishes.map((dish) => {
    const matched = dish.allergies.filter((a) => userAllergies.includes(a));
    return { dish, matched };
  });

  const totalWarnings = dishAllergyWarnings.reduce((acc, curr) => acc + curr.matched.length, 0);

  // Copy Menu text to clipboard
  const handleCopy = () => {
    const textToCopy = `[${meal.typeName}]\n` + meal.dishes.map((d) => `• ${d.name}`).join('\n') + (meal.calorie ? `\n\n칼로리: ${meal.calorie}` : '');
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      {/* Header */}
      <div className={`px-5 py-3.5 border-b flex items-center justify-between ${style.headerBg}`}>
        <div className="flex items-center gap-2.5">
          {style.icon}
          <span className="font-bold text-base tracking-tight">{meal.typeName}</span>
          {meal.calorie && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/80 border border-slate-200/60 shadow-2xs">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              {meal.calorie}
            </span>
          )}
        </div>

        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/90 hover:bg-white text-slate-700 border border-slate-200/80 shadow-2xs transition-all active:scale-95"
          title="식단 메뉴 복사"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">복사됨</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-500" />
              <span>복사</span>
            </>
          )}
        </button>
      </div>

      {/* Allergy Warning Alert if user allergies match */}
      {userAllergies.length > 0 && totalWarnings > 0 && (
        <div className="bg-rose-50 border-b border-rose-100 px-5 py-2 flex items-center justify-between text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>설정한 알레르기 유발 성분이 <strong>{totalWarnings}개</strong> 포함되어 있습니다.</span>
          </div>
          <button
            onClick={onOpenAllergyGuide}
            className="text-[11px] underline font-semibold text-rose-700 hover:text-rose-900"
          >
            확인하기
          </button>
        </div>
      )}

      {/* Dish List Body */}
      <div className="p-5 flex-1 space-y-3">
        <ul className="space-y-2.5">
          {meal.dishes.map((dish, idx) => {
            const matchedAllergies = dish.allergies.filter((a) => userAllergies.includes(a));
            const hasWarning = matchedAllergies.length > 0;

            return (
              <li
                key={idx}
                className={`p-2.5 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
                  hasWarning
                    ? 'bg-rose-50/70 border-rose-200 text-rose-950 font-medium'
                    : 'bg-slate-50/50 border-slate-100/80 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm text-slate-800">{dish.name}</span>
                    {hasWarning && (
                      <span className="px-1.5 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded-md flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        주의
                      </span>
                    )}
                  </div>

                  {/* Allergy Numbers Badge */}
                  {dish.allergies.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      {dish.allergies.map((num) => {
                        const isWarn = userAllergies.includes(num);
                        const label = ALLERGY_MAP[num] || `${num}`;
                        return (
                          <span
                            key={num}
                            onClick={onOpenAllergyGuide}
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold cursor-pointer transition-transform hover:scale-105 ${
                              isWarn
                                ? 'bg-rose-600 text-white font-bold ring-2 ring-rose-300'
                                : 'bg-slate-200/80 text-slate-600 hover:bg-slate-300'
                            }`}
                            title={`${num}: ${label} (클릭 시 알레르기 안내)`}
                          >
                            {num}.{label.split('(')[0]}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Expandable Footer: Nutrients & Origins */}
      <div className="border-t border-slate-150 bg-slate-50/50 p-3 px-5 space-y-2 text-xs">
        <div className="flex items-center gap-3">
          {meal.nutrients.length > 0 && (
            <button
              onClick={() => setShowNutrients(!showNutrients)}
              className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold transition-colors"
            >
              <Info className="w-3.5 h-3.5 text-slate-400" />
              <span>영양성분</span>
              {showNutrients ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}

          {meal.origins.length > 0 && (
            <button
              onClick={() => setShowOrigins(!showOrigins)}
              className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold transition-colors"
            >
              <span>원산지 정보</span>
              {showOrigins ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Nutrients Drawer */}
        {showNutrients && meal.nutrients.length > 0 && (
          <div className="mt-2 p-3 bg-white border border-slate-200 rounded-xl space-y-1.5 animate-in fade-in">
            <h4 className="font-bold text-slate-700 text-[11px] mb-1">영양 성분 정보</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-[11px]">
              {meal.nutrients.map((n, i) => (
                <div key={i} className="flex justify-between py-0.5 border-b border-slate-100">
                  <span className="text-slate-500">{n.name}</span>
                  <span className="font-medium text-slate-800">{n.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Origins Drawer */}
        {showOrigins && meal.origins.length > 0 && (
          <div className="mt-2 p-3 bg-white border border-slate-200 rounded-xl space-y-1.5 animate-in fade-in">
            <h4 className="font-bold text-slate-700 text-[11px] mb-1">식재료 원산지</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
              {meal.origins.map((o, i) => (
                <div key={i} className="flex justify-between py-0.5 border-b border-slate-100">
                  <span className="text-slate-500">{o.name}</span>
                  <span className="font-medium text-slate-800">{o.origin}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
