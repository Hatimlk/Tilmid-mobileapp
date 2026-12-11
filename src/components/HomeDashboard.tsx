import React from 'react';
import {
  Calendar,
  Compass,
  Calculator,
  Sparkles,
  MessageCircle,
  ExternalLink,
  ChevronRight,
  Award,
  Clock,
  Info,
} from 'lucide-react';
import { Announcement, Language, School, UserProfile } from '../types/tilmid';
import { UI_STRINGS, DOMAIN_LABELS, BAC_STREAMS } from '../data/i18n';
import { computeProfileCompatibility, daysUntil, sanitizeExternalUrl } from '../lib/tilmidHelpers';

interface HomeDashboardProps {
  language: Language;
  profile: UserProfile | null;
  schools: School[];
  announcements: Announcement[];
  onOpenSchool: (school: School) => void;
  onNavigateTab: (tab: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  language,
  profile,
  schools,
  announcements,
  onOpenSchool,
  onNavigateTab,
}) => {
  const isAr = language === 'ar';
  const t = UI_STRINGS[language];

  const followedIds = profile?.followedSchoolIds ?? ['fmp', 'ensa', 'encg'];

  // Gather upcoming milestones (preferring followed schools, falling back to accessible ones)
  const upcomingMilestones = schools
    .flatMap((school) =>
      school.milestones.map((m) => ({
        school,
        milestone: m,
        days: daysUntil(m.date),
        isFollowed: followedIds.includes(school.id),
      }))
    )
    .filter((item) => item.days >= 0)
    .sort((a, b) => {
      if (a.isFollowed !== b.isFollowed) return a.isFollowed ? -1 : 1;
      return a.days - b.days;
    });

  const nextHeroMilestone = upcomingMilestones[0];
  const nextThreeDates = upcomingMilestones.slice(0, 3);

  const recommendedSchools = [...schools]
    .map((school) => ({
      school,
      compatibility: computeProfileCompatibility(school, profile),
    }))
    .sort((a, b) => b.compatibility - a.compatibility)
    .slice(0, 4);

  const streamObj = BAC_STREAMS.find((b) => b.id === profile?.bacStream);

  return (
    <div className="space-y-6 pb-4">
      {/* Hero Greeting & Countdown */}
      <section className="rounded-2xl bg-gradient-to-br from-[#040FD9] to-[#030A7A] text-white p-5 sm:p-7 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center relative z-10">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#FDE68A]">
              <span>{t.experienceBadge}</span>
              {profile?.isTilmidAccompanied && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold inline-flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    {t.accompaniedBadge}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-balance">
              {t.welcomeGreeting} {profile ? profile.firstName : isAr ? 'بك في تلميذ' : 'sur TILMID'}
            </h1>

            <p className="text-xs sm:text-sm text-white/82">
              {profile
                ? `${isAr ? streamObj?.ar : streamObj?.fr} · ${profile.city} · ${
                    isAr ? 'المعدل التقديري' : 'Moyenne est.'
                  } ${profile.generalGradeEstimate ?? '—'}/20`
                : t.appTagline}
            </p>
          </div>

          {nextHeroMilestone && (
            <div className="lg:col-span-5 rounded-xl bg-white/12 border border-white/20 p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] text-[#FDE68A] font-medium">
                  {t.nextDeadline} · {isAr ? 'مثال للمراجعة' : 'Exemple à vérifier'}
                </p>
                <p className="font-semibold text-sm truncate mt-0.5">
                  {nextHeroMilestone.school.shortName} —{' '}
                  {isAr ? nextHeroMilestone.milestone.labelAr : nextHeroMilestone.milestone.labelFr}
                </p>
                <p className="text-xs text-white/80 mt-1 tabular-nums">
                  {nextHeroMilestone.milestone.date}
                </p>
              </div>
              <div className="shrink-0 text-center px-3 py-2 rounded-xl bg-white text-[#040FD9]">
                <span className="block font-display text-xl font-bold tabular-nums leading-none">
                  J-{nextHeroMilestone.days}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick Shortcuts */}
      <section>
        <h2 className="text-sm font-semibold text-[#0D163D] dark:text-[#F4F6FC] mb-3">
          {t.quickShortcuts}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => onNavigateTab('orientation')}
            className="min-h-[76px] p-3.5 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 text-start hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors flex flex-col justify-between gap-2"
          >
            <Compass className="w-5 h-5 text-[#040FD9] dark:text-[#7A86FF]" />
            <span className="text-xs sm:text-sm font-medium leading-snug">{t.orientationTest}</span>
          </button>

          <button
            onClick={() => onNavigateTab('simulator')}
            className="min-h-[76px] p-3.5 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 text-start hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors flex flex-col justify-between gap-2"
          >
            <Calculator className="w-5 h-5 text-[#040FD9] dark:text-[#7A86FF]" />
            <span className="text-xs sm:text-sm font-medium leading-snug">{t.thresholdSim}</span>
          </button>

          <button
            onClick={() => onNavigateTab('ai')}
            className="min-h-[76px] p-3.5 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 text-start hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors flex flex-col justify-between gap-2"
          >
            <Sparkles className="w-5 h-5 text-[#C9A24B]" />
            <span className="text-xs sm:text-sm font-medium leading-snug">{t.tilmidAi}</span>
          </button>

          <button
            onClick={() => onNavigateTab('coaching')}
            className="min-h-[76px] p-3.5 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 text-start hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors flex flex-col justify-between gap-2"
          >
            <MessageCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs sm:text-sm font-medium leading-snug">{t.contactAdvisor}</span>
          </button>
        </div>
      </section>

      {/* Two-column desktop grid: Next Dates + Recommended Schools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Mes prochaines dates */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
              <span>{t.myNextDates}</span>
            </h2>
            <button
              onClick={() => onNavigateTab('calendar')}
              className="min-h-[36px] text-xs font-medium text-[#040FD9] dark:text-[#7A86FF] hover:underline whitespace-nowrap"
            >
              {isAr ? 'عرض الكل' : 'Tout voir'}
            </button>
          </div>

          <div className="divide-y divide-[#0D163D]/8 dark:divide-white/8">
            {nextThreeDates.map(({ school, milestone, days }, idx) => (
              <button
                key={`${school.id}-${milestone.type}-${idx}`}
                onClick={() => onOpenSchool(school)}
                className="w-full py-3.5 text-start flex items-center justify-between gap-3 hover:opacity-80 transition-opacity"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#646B82] dark:text-slate-400">
                    <span className="font-semibold text-[#0D163D] dark:text-[#F4F6FC]">
                      {school.shortName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{milestone.date}</span>
                  </div>
                  <p className="text-sm font-medium truncate mt-0.5">
                    {isAr ? milestone.labelAr : milestone.labelFr}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-[#040FD9] dark:text-[#7A86FF] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  J-{days}
                </span>
              </button>
            ))}
          </div>

          <p className="mt-3 pt-3 border-t border-[#0D163D]/8 dark:border-white/8 text-[11px] text-[#646B82] dark:text-slate-400 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>{t.exampleWarning}</span>
          </p>
        </section>

        {/* Recommended Schools */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-semibold">{t.recommendedForYou}</h2>
            <button
              onClick={() => onNavigateTab('schools')}
              className="min-h-[36px] text-xs font-medium text-[#040FD9] dark:text-[#7A86FF] hover:underline whitespace-nowrap"
            >
              {isAr ? 'دليل المدارس' : 'Annuaire complet'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendedSchools.map(({ school, compatibility }) => (
              <button
                key={school.id}
                onClick={() => onOpenSchool(school)}
                className="p-4 rounded-xl bg-[#F6F8FD]/75 dark:bg-[#090E23] border border-[#0D163D]/8 dark:border-white/10 text-start hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#646B82] dark:text-slate-400">
                      {isAr ? DOMAIN_LABELS[school.domain].ar : DOMAIN_LABELS[school.domain].fr} ·{' '}
                      {school.durationYears} {isAr ? 'سنوات' : 'ans'}
                    </p>
                    <h3 className="font-semibold text-sm sm:text-base mt-0.5 text-[#0D163D] dark:text-[#F4F6FC]">
                      {school.shortName}
                    </h3>
                    <p className="text-xs text-[#646B82] dark:text-slate-400 line-clamp-1">
                      {isAr ? school.nameAr : school.nameFr}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#040FD9] dark:text-[#7A86FF] tabular-nums shrink-0">
                    {compatibility}%
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-[#646B82] dark:text-slate-400 pt-2 border-t border-[#0D163D]/8 dark:border-white/8">
                  <span className="truncate">{school.cities.slice(0, 2).join(', ')}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Announcements + TILMID Mentorship spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5">
          <h2 className="font-display text-lg font-semibold mb-4">{t.officialAnnouncements}</h2>
          <div className="divide-y divide-[#0D163D]/8 dark:divide-white/8">
            {announcements.slice(0, 4).map((ann) => (
              <article key={ann.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2 text-xs text-[#646B82] dark:text-slate-400 mb-1">
                  <span className="uppercase font-medium text-[#040FD9] dark:text-[#7A86FF]">{ann.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{ann.publishedAt}</span>
                </div>
                <h3 className="text-sm font-semibold text-[#0D163D] dark:text-[#F4F6FC]">
                  {isAr ? ann.titleAr : ann.titleFr}
                </h3>
                <p className="text-xs text-[#646B82] dark:text-slate-300 mt-1 leading-relaxed">
                  {isAr ? ann.bodyAr : ann.bodyFr}
                </p>
                {ann.officialSource && (
                  <a
                    href={sanitizeExternalUrl(ann.officialSource.split(' ')[0])}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#040FD9] dark:text-[#7A86FF] font-medium mt-2 hover:underline"
                  >
                    <span>{t.verifyOfficial}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* TILMID Coaching Banner */}
        <section className="lg:col-span-5 rounded-2xl overflow-hidden bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 flex flex-col">
          <div className="h-44 overflow-hidden relative">
            <img
              src="/src/assets/images/tilmid_mentorship_1797003750089.jpg"
              alt={isAr ? 'مواكبة تلميذ' : 'Conseiller TILMID avec une bachelière'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#040FD9] dark:text-[#7A86FF]">{t.experienceBadge}</p>
              <h3 className="font-display text-lg font-semibold mt-1">
                {isAr ? 'مواكبة TILMID حتى التسجيل النهائي' : 'Accompagnement TILMID clé en main'}
              </h3>
              <p className="text-xs text-[#646B82] dark:text-slate-300 mt-1.5 leading-relaxed">
                {isAr
                  ? 'دع فريقنا يتكفل بتوجيهك، تسجيلاتك في المنصات الرسمية، وتتبع نتائج المباريات حتى قبولك النهائي.'
                  : 'Confie tes inscriptions sur Cursus Sup, Tawjihi et les concours à un conseiller dédié jusqu’à ton inscription finale.'}
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('coaching')}
              className="w-full min-h-[44px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold hover:opacity-95 transition-opacity"
            >
              {isAr ? 'اكتشف عروض المواكبة' : 'Découvrir les formules TILMID'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
