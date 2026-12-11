import React from 'react';
import { ExternalLink, CheckCircle2, GraduationCap } from 'lucide-react';
import { SCHOLARSHIPS_LIST } from '../data/extraData';
import { Language } from '../types/tilmid';
import { sanitizeExternalUrl } from '../lib/tilmidHelpers';

interface ScholarshipsViewProps {
  language: Language;
}

export const ScholarshipsView: React.FC<ScholarshipsViewProps> = ({ language }) => {
  const isAr = language === 'ar';

  return (
    <div className="space-y-5 pb-4">
      <div>
        <h1 className="font-display text-2xl font-semibold">
          {isAr ? 'المنح والحياة الجامعية' : 'Bourses & Vie étudiante'}
        </h1>
        <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5">
          {isAr
            ? 'منحتي، الأحياء الجامعية، منح التفوق والدراسة بالخارج (للمراجعة عبر المواقع الرسمية).'
            : 'Minhaty, cités universitaires, bourses d’excellence et études à l’étranger (à vérifier sur les sites officiels).'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SCHOLARSHIPS_LIST.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#040FD9] dark:text-[#7A86FF] font-semibold">
                <GraduationCap className="w-4 h-4" />
                <span>{isAr ? item.amountOrBenefitAr : item.amountOrBenefitFr}</span>
              </div>

              <h2 className="font-display text-lg font-semibold">
                {isAr ? item.titleAr : item.titleFr}
              </h2>

              <p className="text-xs sm:text-sm text-[#646B82] dark:text-slate-300 leading-relaxed">
                {isAr ? item.summaryAr : item.summaryFr}
              </p>

              <ul className="space-y-1.5 pt-1">
                {(isAr ? item.eligibilityAr : item.eligibilityFr).map((el, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF] shrink-0 mt-0.5" />
                    <span>{el}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={sanitizeExternalUrl(item.officialUrl)}
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#F6F8FD] dark:hover:bg-white/5"
            >
              <span>{isAr ? 'الموقع الرسمي' : 'Consulter le portail officiel'}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
            </a>
          </article>
        ))}
      </div>
    </div>
  );
};
