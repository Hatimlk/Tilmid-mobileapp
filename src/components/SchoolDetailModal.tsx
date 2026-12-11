import React from 'react';
import {
  X,
  MapPin,
  Clock,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  FolderPlus,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Briefcase,
} from 'lucide-react';
import { Language, School } from '../types/tilmid';
import { BAC_STREAMS, DOMAIN_LABELS, UI_STRINGS } from '../data/i18n';
import { sanitizeExternalUrl } from '../lib/tilmidHelpers';

interface SchoolDetailModalProps {
  school: School | null;
  onClose: () => void;
  language: Language;
  isFollowed: boolean;
  isApplied: boolean;
  isOnline?: boolean;
  onToggleFollow: (schoolId: string) => void;
  onAddApplication: (school: School) => void;
}

export const SchoolDetailModal: React.FC<SchoolDetailModalProps> = ({
  school,
  onClose,
  language,
  isFollowed,
  isApplied,
  isOnline = true,
  onToggleFollow,
  onAddApplication,
}) => {
  if (!school) return null;
  const isAr = language === 'ar';
  const t = UI_STRINGS[language];

  const typeLabel = {
    public: isAr ? 'عمومي' : 'Public',
    semi_public: isAr ? 'شبه عمومي' : 'Semi-public',
    private: isAr ? 'خاص' : 'Privé',
    military: isAr ? 'عسكري' : 'Militaire',
  }[school.type];

  const accessLabel = {
    dossier: isAr ? 'انتقاء على الملف' : 'Sur dossier',
    concours_ecrit: isAr ? 'مباراة كتابية' : 'Concours écrit',
    preselection_ecrit: isAr ? 'انتقاء أولي + كتابي' : 'Présélection + écrit',
    preselection_ecrit_oral: isAr ? 'انتقاء + كتابي + شفوي' : 'Présélection + écrit + oral',
    entretien: isAr ? 'ملف + مقابلة' : 'Dossier + entretien',
  }[school.accessMode];

  const domainLabel = isAr ? DOMAIN_LABELS[school.domain].ar : DOMAIN_LABELS[school.domain].fr;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Sticky modal header */}
        <div className="p-5 border-b border-[#0D163D]/10 dark:border-white/10 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#646B82] dark:text-slate-400">
              <span className="font-semibold text-[#040FD9] dark:text-[#7A86FF]">{typeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{domainLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{school.durationYears} {isAr ? 'سنوات' : 'ans'}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0D163D] dark:text-[#F4F6FC] mt-1">
              {school.shortName} — {isAr ? school.nameAr : school.nameFr}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#646B82] hover:bg-[#F6F8FD] dark:hover:bg-white/10 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* Example / Verification warning */}
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#C9A24B]" />
            <div className="space-y-1">
              <p className="font-medium">{t.exampleWarning}</p>
              <p className="text-[11px] opacity-85">
                {isAr ? 'المصدر الرسمي:' : 'Source officielle :'} {school.officialSource} ·{' '}
                {isAr ? 'آخر تحديث:' : 'Dernière mise à jour :'} {school.lastUpdated}
              </p>
              {!isOnline && (
                <p className="text-[11px] font-medium text-[#040FD9] dark:text-[#7A86FF]">
                  {isAr
                    ? 'بطاقة كاملة محفوظة محلياً للقراءة بدون أنترنت (IndexedDB).'
                    : 'Fiche complète consultable hors-ligne depuis le cache IndexedDB.'}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#0D163D]/90 dark:text-slate-200">
            {isAr ? school.descriptionAr : school.descriptionFr}
          </p>

          {/* Key facts grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23]">
              <p className="text-[#646B82] dark:text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>{isAr ? 'المدن والمؤسسات' : 'Villes & établissements'}</span>
              </p>
              <p className="font-medium mt-1 text-[#0D163D] dark:text-[#F4F6FC]">
                {school.cities.join(', ')}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23]">
              <p className="text-[#646B82] dark:text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>{isAr ? 'طريقة الولوج والمنصة' : 'Accès & plateforme'}</span>
              </p>
              <p className="font-medium mt-1 text-[#0D163D] dark:text-[#F4F6FC]">
                {accessLabel} · {school.platform}
              </p>
            </div>
          </div>

          {/* Accepted Streams */}
          <div>
            <h3 className="text-sm font-semibold mb-2">
              {isAr ? 'شعب البكالوريا المقبولة' : 'Filières du bac acceptées'}
            </h3>
            <p className="text-xs text-[#646B82] dark:text-slate-300 leading-relaxed">
              {school.acceptedStreams
                .map((sid) => {
                  const s = BAC_STREAMS.find((b) => b.id === sid);
                  return s ? (isAr ? s.ar : s.fr) : sid;
                })
                .join(' · ')}
            </p>
          </div>

          {/* Thresholds */}
          <div>
            <h3 className="text-sm font-semibold mb-2">
              {isAr ? 'عتبات الانتقاء السابقة (أمثلة للمراجعة)' : 'Seuils de présélection (exemples à vérifier)'}
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#0D163D]/10 dark:border-white/10">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#F6F8FD] dark:bg-[#090E23] text-[#646B82] dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 px-3 font-medium text-start">{isAr ? 'الشعبة' : 'Filière'}</th>
                    <th className="py-2.5 px-3 font-medium text-start">{isAr ? '2025 (مثال)' : '2025 (ex.)'}</th>
                    <th className="py-2.5 px-3 font-medium text-start">{isAr ? '2024 (مثال)' : '2024 (ex.)'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0D163D]/8 dark:divide-white/8">
                  {school.thresholdsByStream.map((entry) => {
                    const st = BAC_STREAMS.find((b) => b.id === entry.stream);
                    return (
                      <tr key={entry.stream}>
                        <td className="py-2.5 px-3 font-medium">{st ? (isAr ? st.ar : st.shortFr) : entry.stream}</td>
                        <td className="py-2.5 px-3 tabular-nums font-semibold text-[#040FD9] dark:text-[#7A86FF]">
                          {entry.threshold2025Example.toFixed(2)} / 20
                        </td>
                        <td className="py-2.5 px-3 tabular-nums text-[#646B82] dark:text-slate-400">
                          {entry.threshold2024Example.toFixed(2)} / 20
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Exam structure */}
          <div>
            <h3 className="text-sm font-semibold mb-2">
              {isAr ? 'سير المباراة والمواد' : 'Déroulement du concours & épreuves'}
            </h3>
            <div className="space-y-2">
              {school.examStructure.map((ex, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] flex items-center justify-between gap-3 text-xs"
                >
                  <span className="font-medium">{isAr ? ex.subjectAr : ex.subjectFr}</span>
                  <span className="text-[#646B82] dark:text-slate-400 tabular-nums shrink-0">
                    {ex.duration} · Coeff {ex.coefficient}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Required Docs & Fees */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>{isAr ? 'الوثائق المطلوبة' : 'Documents requis'}</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-[#646B82] dark:text-slate-300">
                {(isAr ? school.requiredDocsAr : school.requiredDocsFr).map((doc, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF] shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>{isAr ? 'الرسوم والآفاق المهنية' : 'Frais & Débouchés'}</span>
              </h3>
              <p className="text-xs font-medium text-[#0D163D] dark:text-[#F4F6FC] mb-2">
                {isAr ? school.feesAr : school.feesFr}
              </p>
              <ul className="space-y-1 text-xs text-[#646B82] dark:text-slate-300">
                {(isAr ? school.careersAr : school.careersFr).map((c, idx) => (
                  <li key={idx}>• {c}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Official Link */}
          <div className="pt-2">
            <a
              href={sanitizeExternalUrl(school.applyUrl)}
              target="_blank"
              rel="noreferrer"
              className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 px-4 flex items-center justify-center gap-2 text-xs font-medium hover:bg-[#F6F8FD] dark:hover:bg-white/5 transition-colors"
            >
              <span>{isAr ? 'الموقع الرسمي للتسجيل' : 'Accéder au portail officiel'} ({school.platform})</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
            </a>
          </div>
        </div>

        {/* Sticky bottom actions */}
        <div className="p-4 border-t border-[#0D163D]/10 dark:border-white/10 bg-white dark:bg-[#111936] grid grid-cols-2 gap-3">
          <button
            onClick={() => onToggleFollow(school.id)}
            className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 border transition-colors ${
              isFollowed
                ? 'bg-[#040FD9]/10 border-[#040FD9] text-[#040FD9] dark:bg-[#4F5BFF]/20 dark:border-[#7A86FF] dark:text-[#98A2FF]'
                : 'border-[#0D163D]/15 dark:border-white/15 text-[#0D163D] dark:text-[#F4F6FC]'
            }`}
          >
            {isFollowed ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span className="truncate">{isFollowed ? t.followingSchool : t.followSchool}</span>
          </button>

          <button
            disabled={isApplied}
            onClick={() => onAddApplication(school)}
            className="min-h-[44px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <FolderPlus className="w-4 h-4" />
            <span className="truncate">
              {isApplied ? t.alreadyInApplications : t.addToApplications}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
