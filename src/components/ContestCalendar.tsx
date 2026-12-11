import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, List, Download, ExternalLink, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { ContestMilestone, Language, School, UserProfile } from '../types/tilmid';
import { UI_STRINGS } from '../data/i18n';
import { daysUntil, downloadIcsFile, getGoogleCalendarUrl } from '../lib/tilmidHelpers';

interface ContestCalendarProps {
  language: Language;
  schools: School[];
  profile: UserProfile | null;
  onSelectSchool: (school: School) => void;
}

export const ContestCalendar: React.FC<ContestCalendarProps> = ({
  language,
  schools,
  profile,
  onSelectSchool,
}) => {
  const isAr = language === 'ar';
  const t = UI_STRINGS[language];

  const [viewMode, setViewMode] = useState<'list' | 'month'>('list');
  const [onlyMyBac, setOnlyMyBac] = useState(false);
  const [onlyFollowed, setOnlyFollowed] = useState(false);
  const [typeFilter, setTypeFilter] = useState<'all' | ContestMilestone['type']>('all');

  const [currentMonth, setCurrentMonth] = useState(() => new Date(2027, 5, 1)); // June 2027 example cycle
  const [selectedDayStr, setSelectedDayStr] = useState<string | null>(null);

  const followedIds = profile?.followedSchoolIds ?? [];

  const events = useMemo(() => {
    return schools
      .filter((s) => {
        if (onlyMyBac && profile?.bacStream && !s.acceptedStreams.includes(profile.bacStream)) return false;
        if (onlyFollowed && !followedIds.includes(s.id)) return false;
        return true;
      })
      .flatMap((school) =>
        school.milestones
          .filter((m) => typeFilter === 'all' || m.type === typeFilter)
          .map((milestone) => ({
            school,
            milestone,
            days: daysUntil(milestone.date),
          }))
      )
      .sort((a, b) => a.milestone.date.localeCompare(b.milestone.date));
  }, [schools, onlyMyBac, onlyFollowed, typeFilter, profile?.bacStream, followedIds]);

  const monthYearLabel = currentMonth.toLocaleDateString(isAr ? 'ar-MA' : 'fr-FR', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayWeekday = (new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay() + 6) % 7; // Monday = 0

  const milestoneBadgeText: Record<ContestMilestone['type'], { fr: string; ar: string }> = {
    ouverture: { fr: 'Ouverture', ar: 'فتح التسجيل' },
    cloture: { fr: 'Clôture', ar: 'آخر أجل' },
    preselection: { fr: 'Présélection', ar: 'الانتقاء' },
    ecrit: { fr: 'Écrit', ar: 'الكتابي' },
    oral: { fr: 'Oral', ar: 'الشفوي' },
    resultats: { fr: 'Résultats', ar: 'النتائج' },
  };

  return (
    <div className="space-y-5 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">
            {isAr ? 'مواعيد المباريات والتسجيلات' : 'Calendrier des concours'}
          </h1>
          <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>{t.exampleWarning}</span>
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 self-start">
          <button
            onClick={() => setViewMode('list')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
              viewMode === 'list'
                ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white'
                : 'text-[#646B82] dark:text-slate-300'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>{isAr ? 'قائمة' : 'Liste'}</span>
          </button>
          <button
            onClick={() => setViewMode('month')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
              viewMode === 'month'
                ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white'
                : 'text-[#646B82] dark:text-slate-300'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>{isAr ? 'الشهر' : 'Mois'}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {profile && (
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer bg-white dark:bg-[#111936] px-3 py-2 rounded-xl border border-[#0D163D]/10 dark:border-white/10">
            <input
              type="checkbox"
              checked={onlyMyBac}
              onChange={(e) => setOnlyMyBac(e.target.checked)}
              className="h-4 w-4 accent-[#040FD9] dark:accent-[#7A86FF]"
            />
            <span>{t.accessibleWithMyBac}</span>
          </label>
        )}

        <label className="inline-flex items-center gap-2 text-xs cursor-pointer bg-white dark:bg-[#111936] px-3 py-2 rounded-xl border border-[#0D163D]/10 dark:border-white/10">
          <input
            type="checkbox"
            checked={onlyFollowed}
            onChange={(e) => setOnlyFollowed(e.target.checked)}
            className="h-4 w-4 accent-[#040FD9] dark:accent-[#7A86FF]"
          />
          <span>{isAr ? 'المدارس المتابعة فقط' : 'Mes écoles suivies'}</span>
        </label>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | ContestMilestone['type'])}
          className="min-h-[38px] rounded-xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 px-3 text-xs"
        >
          <option value="all">{isAr ? 'جميع المراحل' : 'Toutes les étapes'}</option>
          {Object.entries(milestoneBadgeText).map(([k, v]) => (
            <option key={k} value={k}>
              {isAr ? v.ar : v.fr}
            </option>
          ))}
        </select>
      </div>

      {/* Month View */}
      {viewMode === 'month' && (
        <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() =>
                setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
              }
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-[#F6F8FD] dark:hover:bg-white/10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-display text-lg font-semibold capitalize">{monthYearLabel}</h2>
            <button
              onClick={() =>
                setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
              }
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-[#F6F8FD] dark:hover:bg-white/10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#646B82] mb-2">
            {(isAr ? ['إث', 'ثل', 'أر', 'خم', 'جم', 'سب', 'أح'] : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']).map(
              (d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              )
            )}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayWeekday }).map((_, i) => (
              <div key={`empty-${i}`} className="h-14 sm:h-20" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const yyyy = currentMonth.getFullYear();
              const mm = String(currentMonth.getMonth() + 1).padStart(2, '0');
              const dd = String(dayNum).padStart(2, '0');
              const dateKey = `${yyyy}-${mm}-${dd}`;
              const dayEvents = events.filter((ev) => ev.milestone.date === dateKey);
              const isSelected = selectedDayStr === dateKey;

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDayStr(isSelected ? null : dateKey)}
                  className={`h-14 sm:h-20 p-1.5 rounded-xl border text-start flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'border-[#040FD9] bg-[#040FD9]/12 dark:border-[#7A86FF] dark:bg-[#4F5BFF]/20'
                      : dayEvents.length > 0
                        ? 'border-[#0D163D]/20 dark:border-white/20 bg-[#F6F8FD] dark:bg-[#090E23]'
                        : 'border-transparent hover:bg-[#F6F8FD] dark:hover:bg-white/5'
                  }`}
                >
                  <span className="text-xs font-semibold tabular-nums">{dayNum}</span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] font-semibold text-[#040FD9] dark:text-[#7A86FF] truncate">
                      {dayEvents.length} {dayEvents.length === 1 ? dayEvents[0].school.shortName : isAr ? 'مواعيد' : 'dates'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Events List (filtered by selectedDayStr when in month mode if chosen) */}
      <div className="space-y-3">
        {(viewMode === 'month' && selectedDayStr
          ? events.filter((e) => e.milestone.date === selectedDayStr)
          : events
        ).map(({ school, milestone, days }, idx) => (
          <div
            key={`${school.id}-${milestone.type}-${milestone.date}-${idx}`}
            className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div
              onClick={() => onSelectSchool(school)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSelectSchool(school);
              }}
              className="min-w-0 cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#646B82] dark:text-slate-400">
                <span className="font-semibold text-[#0D163D] dark:text-[#F4F6FC]">
                  {school.shortName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#040FD9] dark:text-[#7A86FF] font-semibold">
                  {isAr ? milestoneBadgeText[milestone.type].ar : milestoneBadgeText[milestone.type].fr}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{milestone.date}</span>
                {days >= 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-semibold">J-{days}</span>
                  </>
                )}
              </div>
              <h3 className="text-sm sm:text-base font-semibold mt-1 text-[#0D163D] dark:text-[#F4F6FC]">
                {isAr ? milestone.labelAr : milestone.labelFr}
              </h3>
              <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5">
                {isAr ? school.nameAr : school.nameFr}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={getGoogleCalendarUrl(school, milestone)}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] px-3 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F6F8FD] dark:hover:bg-white/5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>Google</span>
              </a>
              <button
                onClick={() => downloadIcsFile(school, milestone)}
                className="min-h-[42px] px-3 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Apple / .ics</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
