import React from 'react';
import { SchoolInfo } from '../types';
import { ExternalLink, CheckCircle2, ShieldCheck, Heart } from 'lucide-react';

interface VercelNoticeFooterProps {
  currentSchool: SchoolInfo;
}

export const VercelNoticeFooter: React.FC<VercelNoticeFooterProps> = ({ currentSchool }) => {
  return (
    <footer className="mt-12 border-t border-slate-200/80 bg-white/60 backdrop-blur-xs py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6 text-xs text-slate-500">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Col 1: Vercel Ready */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Vercel 원클릭 배포 지원</span>
            </div>
            <p className="leading-relaxed">
              본 프로젝트는 React 19 + Vite 기반 SPA로 구성되어 있으며, root에 포함된 <code className="px-1 py-0.5 bg-slate-100 rounded text-slate-700">vercel.json</code> 설정을 통해 Vercel에 직접 배포하여 바로 사용할 수 있습니다.
            </p>
          </div>

          {/* Col 2: Data Source */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>공공데이터 NEIS Open API</span>
            </div>
            <p className="leading-relaxed">
              교육부 나이스(NEIS) 오픈 API 실시간 데이터 규격을 준수합니다. (현재 선택 학교: <strong className="text-slate-700">{currentSchool.SCHUL_NM}</strong>)
            </p>
          </div>

          {/* Col 3: Allergy & Features */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
              <Heart className="w-4 h-4 text-rose-500" />
              <span>스마트 알레르기 안내</span>
            </div>
            <p className="leading-relaxed">
              식약처 지정 19가지 알레르기 유발물질 자동 분석 및 맞춤 경고 알림 기능을 지원합니다.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <div>
            © 2026 NEIS School Meal Diet Service. Powered by Open NEIS API.
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://open.neis.go.kr/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-slate-600 transition-colors"
            >
              <span>NEIS 오픈 API 공식 사이트</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
