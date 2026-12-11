import React, { useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Scale,
  X,
  SlidersHorizontal,
  ChevronRight,
} from 'lucide-react';
import {
  AccessMode,
  Language,
  School,
  SchoolDomain,
  SchoolType,
  UserProfile,
} from '../types/tilmid';
import { DOMAIN_LABELS, MOROCCO_CITIES, UI_STRINGS } from '../data/i18n';
import { computeProfileCompatibility } from '../lib/tilmidHelpers';

interface SchoolDirectoryProps {
  language: Language;
  schools: School[];
  profile: UserProfile | null;
  onSelectSchool: (school: School) => void;
  onToggleFollow: (schoolId: string) => void;
}

export const SchoolDirectory: React.FC<SchoolDirectoryProps> = ({
  language,
  schools,
  profile,
  onSelectSchool,
  onToggleFollow,
}) => {
  const isAr = language === 'ar';
  const t = UI_STRINGS[language];

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | SchoolType>('all');
  const [domainFilter, setDomainFilter] = useState<'all' | SchoolDomain>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [accessFilter, setAccessFilter] = useState<'all' | AccessMode>('all');
  const [onlyMyBac, setOnlyMyBac] = useState<boolean>(false);
  const [freeOnly, setFreeOnly] = useState<boolean>(false);
  const [onlyFollowed, setOnlyFollowed] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState(false);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const followedIds = profile?.followedSchoolIds ?? [];

  const filteredSchools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schools.filter((s) => {
      if (q) {
        const hay = `${s.shortName} ${s.nameFr} ${s.nameAr} ${s.cities.join(' ')} ${s.domain}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (typeFilter !== 'all' && s.type !== typeFilter) return false;
      if (domainFilter !== 'all' && s.domain !== domainFilter) return false;
      if (cityFilter !== 'all' && !s.cities.includes(cityFilter)) return false;
      if (accessFilter !== 'all' && s.accessMode !== accessFilter) return false;
      if (freeOnly && s.feesNumericMax > 0) return false;
      if (onlyFollowed && !followedIds.includes(s.id)) return false;
      if (onlyMyBac && profile?.bacStream && !s.acceptedStreams.includes(profile.bacStream)) {
        return false;
      }
      return true;
    });
  }, [
    schools,
    query,
    typeFilter,
    domainFilter,
    cityFilter,
    accessFilter,
    onlyMyBac,
    freeOnly,
    onlyFollowed,
    followedIds,
    profile?.bacStream,
  ]);

  const toggleCompare = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const comparedSchools = schools.filter((s) => compareIds.includes(s.id));

  return (
    <div className="space-y-5 pb-4">
      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">
            {isAr ? 'دليل المدارس العليا' : 'Annuaire des écoles post-bac'}
          </h1>
          <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5">
            {filteredSchools.length} {isAr ? 'مؤسسة وشبكة' : 'établissements & réseaux'} ·{' '}
            {isAr ? 'معطيات تجريبية للمراجعة' : 'Valeurs d’exemple à vérifier'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {compareIds.length >= 2 && (
            <button
              onClick={() => setCompareOpen(true)}
              className="min-h-[44px] px-4 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <Scale className="w-4 h-4" />
              <span>
                {t.compareSchools} ({compareIds.length})
              </span>
            </button>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-white dark:bg-[#111936] text-xs font-medium inline-flex items-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>{isAr ? 'تصفية' : 'Filtres'}</span>
          </button>
        </div>
      </div>

      {/* Search Bar & Type Filter Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#646B82] absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchSchoolsPlaceholder}
            className="w-full min-h-[46px] ps-10 pe-4 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/12 dark:border-white/12 text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setOnlyFollowed((v) => !v)}
            aria-pressed={onlyFollowed}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-colors ${
              onlyFollowed
                ? 'bg-[#040FD9] text-white border-[#040FD9] dark:bg-[#4F5BFF] dark:border-[#4F5BFF]'
                : 'bg-white dark:bg-[#111936] text-[#040FD9] dark:text-[#7A86FF] border-[#040FD9]/30 dark:border-[#7A86FF]/35 hover:border-[#040FD9]'
            }`}
          >
            {onlyFollowed ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span>
              {isAr ? 'المتابَعة' : 'Suivies'} ({followedIds.length})
            </span>
          </button>

          {[
            { id: 'all', fr: 'Toutes', ar: 'الكل' },
            { id: 'public', fr: 'Public', ar: 'عمومي' },
            { id: 'semi_public', fr: 'Semi-public', ar: 'شبه عمومي' },
            { id: 'military', fr: 'Militaire', ar: 'عسكري' },
            { id: 'private', fr: 'Privé', ar: 'خاص' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTypeFilter(tab.id as 'all' | SchoolType)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                typeFilter === tab.id
                  ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white'
                  : 'bg-white dark:bg-[#111936] text-[#646B82] dark:text-slate-300 border border-[#0D163D]/10 dark:border-white/10'
              }`}
            >
              {isAr ? tab.ar : tab.fr}
            </button>
          ))}
        </div>
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-[#646B82] mb-1">
              {isAr ? 'المجال' : 'Domaine'}
            </label>
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value as 'all' | SchoolDomain)}
              className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
            >
              <option value="all">{isAr ? 'جميع المجالات' : 'Tous les domaines'}</option>
              {(Object.keys(DOMAIN_LABELS) as SchoolDomain[]).map((d) => (
                <option key={d} value={d}>
                  {isAr ? DOMAIN_LABELS[d].ar : DOMAIN_LABELS[d].fr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#646B82] mb-1">
              {isAr ? 'المدينة' : 'Ville'}
            </label>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
            >
              <option value="all">{isAr ? 'جميع المدن' : 'Toutes les villes'}</option>
              {MOROCCO_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#646B82] mb-1">
              {isAr ? 'طريقة الولوج' : 'Mode d’accès'}
            </label>
            <select
              value={accessFilter}
              onChange={(e) => setAccessFilter(e.target.value as 'all' | AccessMode)}
              className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
            >
              <option value="all">{isAr ? 'الكل' : 'Tous les modes'}</option>
              <option value="dossier">{isAr ? 'على الملف' : 'Sur dossier'}</option>
              <option value="preselection_ecrit">{isAr ? 'انتقاء + كتابي' : 'Présélection + écrit'}</option>
              <option value="preselection_ecrit_oral">{isAr ? 'انتقاء + كتابي + شفوي' : 'Présélection + écrit + oral'}</option>
            </select>
          </div>

          <div className="sm:col-span-3 flex flex-wrap items-center gap-4 pt-1">
            {profile && (
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyMyBac}
                  onChange={(e) => setOnlyMyBac(e.target.checked)}
                  className="h-4 w-4 accent-[#040FD9] dark:accent-[#7A86FF]"
                />
                <span>{t.accessibleWithMyBac}</span>
              </label>
            )}
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={(e) => setFreeOnly(e.target.checked)}
                className="h-4 w-4 accent-[#040FD9] dark:accent-[#7A86FF]"
              />
              <span>{isAr ? 'مجاني فقط (عمومي/عسكري)' : 'Gratuit uniquement (Public / Militaire)'}</span>
            </label>
          </div>
        </div>
      )}

      {/* Schools Grid */}
      {filteredSchools.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 text-center">
          <p className="text-sm font-medium">
            {isAr ? 'لا توجد مدرسة مطابقة لهذه الفلاتر.' : 'Aucune école ne correspond à ces critères.'}
          </p>
          <button
            onClick={() => {
              setQuery('');
              setTypeFilter('all');
              setDomainFilter('all');
              setCityFilter('all');
              setAccessFilter('all');
              setOnlyMyBac(false);
              setFreeOnly(false);
              setOnlyFollowed(false);
            }}
            className="mt-3 min-h-[40px] px-4 rounded-xl text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF] hover:underline"
          >
            {isAr ? 'إعادة تعيين الفلاتر' : 'Réinitialiser les filtres'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSchools.map((school) => {
            const isFollowed = followedIds.includes(school.id);
            const isCompared = compareIds.includes(school.id);
            const compat = computeProfileCompatibility(school, profile);
            const domainName = isAr ? DOMAIN_LABELS[school.domain].ar : DOMAIN_LABELS[school.domain].fr;
            const typeText =
              school.type === 'public'
                ? isAr
                  ? 'عمومي'
                  : 'Public'
                : school.type === 'semi_public'
                  ? isAr
                    ? 'شبه عمومي'
                    : 'Semi-public'
                  : school.type === 'military'
                    ? isAr
                      ? 'عسكري'
                      : 'Militaire'
                    : isAr
                      ? 'خاص'
                      : 'Privé';

            return (
              <div
                key={school.id}
                onClick={() => onSelectSchool(school)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSchool(school);
                  }
                }}
                className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors cursor-pointer flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#646B82] dark:text-slate-400">
                    <span className="truncate">
                      {typeText} · {domainName} · {school.durationYears} {isAr ? 'سنوات' : 'ans'}
                    </span>
                    {profile && (
                      <span className="font-semibold text-[#040FD9] dark:text-[#7A86FF] tabular-nums shrink-0">
                        {compat}%
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-semibold mt-1.5 text-[#0D163D] dark:text-[#F4F6FC]">
                    {school.shortName}
                  </h3>
                  <p className="text-xs font-medium text-[#0D163D]/80 dark:text-slate-300 line-clamp-1">
                    {isAr ? school.nameAr : school.nameFr}
                  </p>
                  <p className="text-xs text-[#646B82] dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {isAr ? school.descriptionAr : school.descriptionFr}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#0D163D]/8 dark:border-white/8 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFollow(school.id);
                      }}
                      aria-label={t.followSchool}
                      className={`min-h-[40px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 transition-colors ${
                        isFollowed
                          ? 'text-[#040FD9] bg-[#040FD9]/10 dark:text-[#7A86FF] dark:bg-[#4F5BFF]/20'
                          : 'text-[#646B82] hover:bg-[#F6F8FD] dark:hover:bg-white/5'
                      }`}
                    >
                      {isFollowed ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                      <span>{isFollowed ? (isAr ? 'متابَع' : 'Suivie') : isAr ? 'متابعة' : 'Suivre'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => toggleCompare(school.id, e)}
                      className={`min-h-[40px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 transition-colors ${
                        isCompared
                          ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white'
                          : 'text-[#646B82] hover:bg-[#F6F8FD] dark:hover:bg-white/5'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>{isAr ? 'قارن' : 'Comparer'}</span>
                    </button>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[#646B82]" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Side-by-side Comparator Modal */}
      {compareOpen && comparedSchools.length >= 2 && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-4xl rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold">
                {isAr ? 'مقارنة المدارس' : 'Comparateur d’écoles'}
              </h2>
              <button
                onClick={() => setCompareOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#646B82]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#0D163D]/10 dark:border-white/10">
                    <th className="py-3 px-3 text-start text-[#646B82]">{isAr ? 'المعيار' : 'Critère'}</th>
                    {comparedSchools.map((s) => (
                      <th key={s.id} className="py-3 px-3 text-start font-display text-sm font-semibold">
                        {s.shortName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0D163D]/8 dark:divide-white/8">
                  <tr>
                    <td className="py-3 px-3 font-medium text-[#646B82]">{isAr ? 'النوع' : 'Type'}</td>
                    {comparedSchools.map((s) => (
                      <td key={s.id} className="py-3 px-3">{s.type}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-medium text-[#646B82]">{isAr ? 'المدة' : 'Durée'}</td>
                    {comparedSchools.map((s) => (
                      <td key={s.id} className="py-3 px-3 tabular-nums">{s.durationYears} {isAr ? 'سنوات' : 'ans'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-medium text-[#646B82]">{isAr ? 'الرسوم' : 'Frais'}</td>
                    {comparedSchools.map((s) => (
                      <td key={s.id} className="py-3 px-3">{isAr ? s.feesAr : s.feesFr}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-medium text-[#646B82]">{isAr ? 'الولوج' : 'Accès'}</td>
                    {comparedSchools.map((s) => (
                      <td key={s.id} className="py-3 px-3">{s.accessMode.replace(/_/g, ' ')}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-medium text-[#646B82]">{isAr ? 'المنصة' : 'Plateforme'}</td>
                    {comparedSchools.map((s) => (
                      <td key={s.id} className="py-3 px-3">{s.platform}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-medium text-[#646B82]">{isAr ? 'مثال العتبة' : 'Seuil ex.'}</td>
                    {comparedSchools.map((s) => (
                      <td key={s.id} className="py-3 px-3 tabular-nums font-semibold text-[#040FD9] dark:text-[#7A86FF]">
                        {s.thresholdsByStream[0] ? `${s.thresholdsByStream[0].threshold2025Example}/20` : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-medium text-[#646B82]">{isAr ? 'المدن' : 'Villes'}</td>
                    {comparedSchools.map((s) => (
                      <td key={s.id} className="py-3 px-3">{s.cities.slice(0, 4).join(', ')}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
