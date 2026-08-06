import React from 'react';
import { ALLERGY_MAP } from '../types';
import { ShieldAlert, X, Check, Info } from 'lucide-react';

interface AllergyGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  userAllergies: number[];
  onToggleUserAllergy: (num: number) => void;
  onClearUserAllergies: () => void;
}

export const AllergyGuideModal: React.FC<AllergyGuideModalProps> = ({
  isOpen,
  onClose,
  userAllergies,
  onToggleUserAllergy,
  onClearUserAllergies,
}) => {
  if (!isOpen) return null;

  const allergyEntries = Object.entries(ALLERGY_MAP).map(([key, value]) => ({
    id: parseInt(key, 10),
    name: value,
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">알레르기 정보 및 개인 설정</h3>
              <p className="text-xs text-slate-500">식약처 지정 19가지 알레르기 유발물질 번호표</p>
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

        {/* Info Banner */}
        <div className="px-6 py-3 bg-amber-50/80 border-b border-amber-100 flex items-start gap-2.5 text-xs text-amber-900">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            나의 알레르기 성분을 선택해두면, 급식 메뉴 중 주의해야 할 음식에 <strong>경고 표시</strong>가 나타납니다.
          </span>
        </div>

        {/* Allergy List */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              성분 선택 ({userAllergies.length}개 선택됨)
            </span>
            {userAllergies.length > 0 && (
              <button
                onClick={onClearUserAllergies}
                className="text-xs text-slate-500 hover:text-rose-600 underline underline-offset-2 transition-colors"
              >
                전체 해제
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {allergyEntries.map(({ id, name }) => {
              const isSelected = userAllergies.includes(id);
              return (
                <button
                  key={id}
                  onClick={() => onToggleUserAllergy(id)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium border text-left transition-all ${
                    isSelected
                      ? 'bg-rose-50 border-rose-300 text-rose-700 shadow-xs'
                      : 'bg-slate-50/60 border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                      isSelected ? 'bg-rose-200 text-rose-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {id}
                    </span>
                    <span className="truncate">{name}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 text-white font-medium text-sm rounded-xl hover:bg-slate-800 transition-colors shadow-xs"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};
