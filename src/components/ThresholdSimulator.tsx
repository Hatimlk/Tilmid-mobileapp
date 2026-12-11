import React, { useState } from 'react';
import { Calculator, CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';
import { BAC_STREAMS, UI_STRINGS } from '../data/i18n';
import { BacStreamId, Language, School, UserProfile } from '../types/tilmid';
import { evaluateEligibility } from '../lib/tilmidHelpers';

interface ThresholdSimulatorProps {
  language: Language;
  profile: UserProfile | null;
  schools: School[];
  onSelectSchool: (school: School) => void;
}

export const ThresholdSimulator: React.FC<ThresholdSimulatorProps> = ({
  language,
  profile,
  schools,
  onSelectSchool,
}) => {
  const isAr = language === 'ar';
  const t = UI_STRINGS[language];

  const [stream, setStream] = useState<BacStreamId>(profile?.bacStream ?? 'pc');
  const [regional, setRegional] = useState<number>(profile?.regionalGrade ?? 14.5);
  const [national, setNational] = useState<number>(profile?.nationalGradeEstimate ?? 15.0);
  const [general, setGeneral] = useState<number>(profile?.generalGradeEstimate ?? 14.8);

  const formula75_25 = Number((national * 0.75 + regional * 0.25).toFixed(2));

  const results = schools
    .map((school) => ({
      school,
      ...evaluateEligibility(school, stream, regional, national, general),
    }))
    .filter((r) => r.verdict !== 'ineligible_stream');

  return (
    <div className="space-y-5 pb-4">
      <div>
        <h1 className="font-display text-2xl font-semibold">
          {isAr ? 'محاكي عتبات الانتقاء والأهلية' : 'Simulateur de seuils & éligibilité'}
        </h1>
        <p className="text-xs text-[#646B82] dark:text-slate-400 mt-1 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
          <span>{t.exampleWarning}</span>
        </p>
      </div>

      {/* Inputs card */}
      <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#646B82] mb-1">
              {isAr ? 'الشعبة' : 'Filière du bac'}
            </label>
            <select
              value={stream}
              onChange={(e) => setStream(e.target.value as BacStreamId)}
              className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs font-medium"
            >
              {BAC_STREAMS.map((s) => (
                <option key={s.id} value={s.id}>
                  {isAr ? s.ar : s.shortFr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#646B82] mb-1">
              {isAr ? 'الجهوي (/20)' : 'Régional (/20)'}
            </label>
            <input
              type="number"
              step="0.25"
              min="0"
              max="20"
              value={regional}
              onChange={(e) => setRegional(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
              className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm font-semibold tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#646B82] mb-1">
              {isAr ? 'الوطني (/20)' : 'National (/20)'}
            </label>
            <input
              type="number"
              step="0.25"
              min="0"
              max="20"
              value={national}
              onChange={(e) => setNational(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
              className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm font-semibold tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#646B82] mb-1">
              {isAr ? 'المعدل العام (/20)' : 'Moyenne générale (/20)'}
            </label>
            <input
              type="number"
              step="0.25"
              min="0"
              max="20"
              value={general}
              onChange={(e) => setGeneral(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
              className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm font-semibold tabular-nums"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-[#0D163D]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-2 text-[#646B82] dark:text-slate-300">
            <Calculator className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>
              {isAr
                ? 'نقطة الانتقاء (75% وطني + 25% جهوي):'
                : 'Note de présélection (75% National + 25% Régional) :'}
            </span>
          </span>
          <span className="font-display text-lg font-bold text-[#040FD9] dark:text-[#7A86FF] tabular-nums">
            {formula75_25.toFixed(2)} / 20
          </span>
        </div>
      </section>

      {/* Results list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {results.map(({ school, verdict, studentScore, referenceThreshold }) => {
          const statusMeta = {
            probable: {
              label: isAr ? 'محتمل (Probable)' : 'Probable',
              icon: CheckCircle2,
              cls: 'text-emerald-700 dark:text-emerald-400',
            },
            borderline: {
              label: isAr ? 'على الحد (Limite)' : 'Limite',
              icon: AlertTriangle,
              cls: 'text-amber-700 dark:text-amber-400',
            },
            difficult: {
              label: isAr ? 'صعب (Difficile)' : 'Difficile',
              icon: XCircle,
              cls: 'text-red-700 dark:text-red-400',
            },
            unknown: {
              label: isAr ? 'غير محدد' : 'À vérifier',
              icon: Info,
              cls: 'text-[#646B82]',
            },
            ineligible_stream: {
              label: '',
              icon: Info,
              cls: '',
            },
          }[verdict];

          const Icon = statusMeta.icon;

          return (
            <button
              key={school.id}
              onClick={() => onSelectSchool(school)}
              className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-4 text-start hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="font-display text-base font-semibold">{school.shortName}</p>
                <p className="text-xs text-[#646B82] dark:text-slate-400 truncate">
                  {isAr ? school.nameAr : school.nameFr}
                </p>
                <p className="text-[11px] text-[#646B82] dark:text-slate-400 mt-1 tabular-nums">
                  {isAr ? 'نقطتك:' : 'Ta note :'} <strong>{studentScore.toFixed(2)}</strong> ·{' '}
                  {isAr ? 'عتبة مثال:' : 'Seuil ex. :'}{' '}
                  <strong>{referenceThreshold !== null ? referenceThreshold.toFixed(2) : '—'}</strong>
                </p>
              </div>

              <div className={`shrink-0 flex items-center gap-1.5 text-xs font-semibold ${statusMeta.cls}`}>
                <Icon className="w-4 h-4" />
                <span>{statusMeta.label}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
