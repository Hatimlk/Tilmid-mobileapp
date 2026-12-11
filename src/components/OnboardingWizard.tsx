import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { BAC_STREAMS, DOMAIN_LABELS, MOROCCO_CITIES } from '../data/i18n';
import {
  BacStreamId,
  BacYear,
  BudgetType,
  Language,
  SchoolDomain,
  UserProfile,
} from '../types/tilmid';
import { PrivacyModal } from './PrivacyModal';
import { TilmidLogo } from './TilmidLogo';

interface OnboardingWizardProps {
  uid: string;
  email?: string;
  displayName?: string;
  initialRole: 'student' | 'parent';
  language: Language;
  onComplete: (profile: Omit<UserProfile, 'createdAt' | 'updatedAt'>) => Promise<void>;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  uid,
  email,
  displayName,
  initialRole,
  language,
  onComplete,
}) => {
  const isAr = language === 'ar';
  const nameParts = (displayName || '').trim().split(' ');
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Step 1
  const [firstName, setFirstName] = useState(nameParts[0] || '');
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' ') || '');
  const [city, setCity] = useState('Casablanca');
  const [whatsapp, setWhatsapp] = useState('+2126');
  const [partnerCode, setPartnerCode] = useState('');

  // Step 2
  const [bacYear, setBacYear] = useState<BacYear>('2eme_bac');
  const [bacStream, setBacStream] = useState<BacStreamId>('pc');

  // Step 3
  const [regionalGrade, setRegionalGrade] = useState<string>('14.5');
  const [nationalGradeEstimate, setNationalGradeEstimate] = useState<string>('15.0');
  const [generalGradeEstimate, setGeneralGradeEstimate] = useState<string>('14.8');

  // Step 4
  const [interests, setInterests] = useState<SchoolDomain[]>(['ingenierie', 'informatique']);
  const [preferredCities, setPreferredCities] = useState<string[]>(['Casablanca', 'Rabat']);
  const [budgetType, setBudgetType] = useState<BudgetType>('public_only');
  const [privacyAccepted, setPrivacyAccepted] = useState(true);

  const toggleInterest = (domain: SchoolDomain) => {
    setInterests((prev) =>
      prev.includes(domain)
        ? prev.filter((d) => d !== domain)
        : prev.length < 6
          ? [...prev, domain]
          : prev
    );
  };

  const toggleCity = (c: string) => {
    setPreferredCities((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : prev.length < 6 ? [...prev, c] : prev
    );
  };

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (!firstName.trim() || !lastName.trim() || whatsapp.trim().length < 6) {
        setError(
          isAr
            ? 'يرجى ملء الاسم والنسب ورقم الواتساب.'
            : 'Merci de renseigner ton prénom, nom et numéro WhatsApp.'
        );
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async () => {
    if (!privacyAccepted) {
      setError(
        isAr
          ? 'الموافقة على سياسة حماية المعطيات إلزامية.'
          : 'L’acceptation de la politique de confidentialité (Loi 09-08) est requise.'
      );
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const reg = Math.min(20, Math.max(0, Number(regionalGrade) || 12));
      const nat = Math.min(20, Math.max(0, Number(nationalGradeEstimate) || 12));
      const gen = Math.min(20, Math.max(0, Number(generalGradeEstimate) || (nat * 0.5 + reg * 0.25 + 14 * 0.25)));

      await onComplete({
        uid,
        role: initialRole,
        firstName: firstName.trim().slice(0, 60),
        lastName: lastName.trim().slice(0, 60),
        email: email || '',
        city,
        whatsapp: whatsapp.trim().slice(0, 24),
        bacYear,
        bacStream,
        regionalGrade: Number(reg.toFixed(2)),
        nationalGradeEstimate: Number(nat.toFixed(2)),
        generalGradeEstimate: Number(gen.toFixed(2)),
        interests,
        preferredCities,
        budgetType,
        partnerCode: partnerCode.trim().slice(0, 40),
        tilmidPlan: 'free',
        isTilmidAccompanied: false,
        followedSchoolIds: ['fmp', 'ensa', 'encg'],
        language,
        privacyAccepted: true,
        onboardingCompleted: true,
        notificationPrefs: {
          push: true,
          whatsapp: true,
          email: false,
          j7: true,
          j3: true,
          j1: true,
          results: true,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FD] dark:bg-[#090E23] text-[#0D163D] dark:text-[#F4F6FC] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-6 sm:p-8 shadow-sm">
        {/* Progress bar */}
        <div className="flex items-center justify-between text-xs text-[#646B82] dark:text-slate-400 mb-3">
          <span className="font-semibold text-[#040FD9] dark:text-[#7A86FF] inline-flex items-center gap-2">
            <TilmidLogo size="sm" />
            <span>TILMID · {isAr ? `الخطوة ${step} من 4` : `Étape ${step} sur 4`}</span>
          </span>
          <span className="tabular-nums">{step * 25}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#0D163D]/10 dark:bg-white/10 overflow-hidden mb-6">
          <div
            className="h-full bg-[#040FD9] dark:bg-[#4F5BFF] transition-all duration-300"
            style={{ width: `${step * 25}%` }}
          />
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-xs text-red-700 dark:text-red-200">
            {error}
          </div>
        )}

        {/* Step 1: Identity & Partner code */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                {isAr ? 'معلوماتك الأساسية' : 'Faisons connaissance'}
              </h2>
              <p className="text-sm text-[#646B82] dark:text-slate-400 mt-1">
                {isAr
                  ? 'نستعمل هذه المعلومات لتخصيص المدارس حسب مدينتك.'
                  : 'Ces infos personnalisent ton tableau de bord et tes alertes.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                  {isAr ? 'الاسم الشخصي' : 'Prénom'}
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Salma"
                  className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                  {isAr ? 'الاسم العائلي' : 'Nom'}
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Bennani"
                  className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                  {isAr ? 'المدينة' : 'Ville'}
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm"
                >
                  {MOROCCO_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                  {isAr ? 'رقم الواتساب' : 'Téléphone WhatsApp'}
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+212612345678"
                  className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                {isAr ? 'رمز الشريك / مركز الدعم (اختياري)' : 'Code partenaire (centre de soutien, optionnel)'}
              </label>
              <input
                type="text"
                value={partnerCode}
                onChange={(e) => setPartnerCode(e.target.value.toUpperCase())}
                placeholder="Ex: CENTRE-CASA-01"
                className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm"
              />
            </div>
          </div>
        )}

        {/* Step 2: Bac Year & Stream */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                {isAr ? 'المستوى والشعبة' : 'Ta filière du Baccalauréat'}
              </h2>
              <p className="text-sm text-[#646B82] dark:text-slate-400 mt-1">
                {isAr
                  ? 'نستعمل شعبتك لفرز المدارس والمباريات المتاحة لك.'
                  : 'Pour filtrer automatiquement les écoles accessibles avec ton bac.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: '1ere_bac', fr: '1re Bac', ar: 'الأولى باك' },
                { id: '2eme_bac', fr: '2e Bac', ar: 'الثانية باك' },
                { id: 'bachelier', fr: 'Bachelier', ar: 'حاصل على الباك' },
              ].map((yr) => (
                <button
                  key={yr.id}
                  type="button"
                  onClick={() => setBacYear(yr.id as BacYear)}
                  className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                    bacYear === yr.id
                      ? 'bg-[#040FD9] text-white border-[#040FD9] dark:bg-[#4F5BFF] dark:border-[#4F5BFF]'
                      : 'border-[#0D163D]/15 dark:border-white/15 text-[#646B82] dark:text-slate-300'
                  }`}
                >
                  {isAr ? yr.ar : yr.fr}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
              {BAC_STREAMS.map((stream) => (
                <button
                  key={stream.id}
                  type="button"
                  onClick={() => setBacStream(stream.id)}
                  className={`min-h-[46px] text-start px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition-colors ${
                    bacStream === stream.id
                      ? 'bg-[#040FD9]/10 border-[#040FD9] text-[#040FD9] dark:bg-[#4F5BFF]/20 dark:border-[#7A86FF] dark:text-white'
                      : 'border-[#0D163D]/12 dark:border-white/12 text-[#0D163D]/80 dark:text-slate-300 hover:bg-[#F6F8FD] dark:hover:bg-white/5'
                  }`}
                >
                  <span>{isAr ? stream.ar : stream.fr}</span>
                  {bacStream === stream.id && <Check className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF] shrink-0" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Grades */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                {isAr ? 'النقط والمعدلات التقديرية' : 'Tes notes (modifiables plus tard)'}
              </h2>
              <p className="text-sm text-[#646B82] dark:text-slate-400 mt-1">
                {isAr
                  ? 'يمكنك تعديلها في أي وقت لحساب عتبات الانتقاء.'
                  : 'Utilisées par le simulateur de seuils et les recommandations.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                  {isAr ? 'نقطة الامتحان الجهوي (/20)' : 'Note du Régional (/20)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={regionalGrade}
                  onChange={(e) => setRegionalGrade(e.target.value)}
                  className="w-full min-h-[48px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-base font-semibold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                  {isAr ? 'الوطني المتوقع (/20)' : 'National estimé (/20)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={nationalGradeEstimate}
                  onChange={(e) => setNationalGradeEstimate(e.target.value)}
                  className="w-full min-h-[48px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-base font-semibold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                  {isAr ? 'المعدل العام المتوقع (/20)' : 'Moyenne générale (/20)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={generalGradeEstimate}
                  onChange={(e) => setGeneralGradeEstimate(e.target.value)}
                  className="w-full min-h-[48px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-base font-semibold tabular-nums"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/10 dark:border-white/10 text-xs text-[#646B82] dark:text-slate-300">
              {isAr
                ? 'ملاحظة: أغلب المدارس العمومية تحسب نقطة الانتقاء بنسبة 75% للوطني و25% للجهوي.'
                : 'Astuce : la majorité des écoles publiques (Médecine, ENSA, ENSAM, ENCG) calculent le seuil avec 75% National + 25% Régional.'}
            </div>
          </div>
        )}

        {/* Step 4: Interests, Cities, Budget */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                {isAr ? 'اهتماماتك والمدن المفضلة' : 'Tes objectifs et préférences'}
              </h2>
            </div>

            <div>
              <p className="text-xs font-medium text-[#646B82] dark:text-slate-300 mb-2">
                {isAr ? 'المجالات التي تهمك (حتى 6)' : 'Centres d’intérêt (jusqu’à 6)'}
              </p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(DOMAIN_LABELS) as SchoolDomain[]).map((dom) => {
                  const active = interests.includes(dom);
                  return (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => toggleInterest(dom)}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#040FD9] text-white border-[#040FD9] dark:bg-[#4F5BFF] dark:border-[#4F5BFF]'
                          : 'border-[#0D163D]/15 dark:border-white/15 text-[#646B82] dark:text-slate-300'
                      }`}
                    >
                      {isAr ? DOMAIN_LABELS[dom].ar : DOMAIN_LABELS[dom].fr}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#646B82] dark:text-slate-300 mb-2">
                {isAr ? 'المدن المفضلة للدراسة' : 'Villes préférées'}
              </p>
              <div className="flex flex-wrap gap-2">
                {MOROCCO_CITIES.slice(0, 10).map((c) => {
                  const active = preferredCities.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleCity(c)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#040FD9]/12 border-[#040FD9] text-[#040FD9] dark:bg-[#4F5BFF]/20 dark:border-[#7A86FF] dark:text-white'
                          : 'border-[#0D163D]/15 dark:border-white/15 text-[#646B82] dark:text-slate-300'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#646B82] dark:text-slate-300 mb-2">
                {isAr ? 'الميزانية' : 'Budget études'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'public_only', fr: 'Public uniquement', ar: 'العمومي فقط' },
                  { id: 'public_and_semi', fr: 'Public + Bourses', ar: 'عمومي + منح' },
                  { id: 'private_possible', fr: 'Privé possible', ar: 'الخاص ممكن' },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBudgetType(b.id as BudgetType)}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-colors ${
                      budgetType === b.id
                        ? 'bg-[#040FD9] text-white border-[#040FD9] dark:bg-[#4F5BFF] dark:border-[#4F5BFF]'
                        : 'border-[#0D163D]/15 dark:border-white/15 text-[#646B82] dark:text-slate-300'
                    }`}
                  >
                    {isAr ? b.ar : b.fr}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#646B82] dark:text-slate-300 pt-2">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#040FD9] dark:accent-[#7A86FF]"
              />
              <span>
                {isAr ? 'أؤكد موافقتي على ' : 'Je confirme accepter la '}
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="underline font-medium text-[#040FD9] dark:text-[#7A86FF]"
                >
                  {isAr ? 'سياسة الخصوصية (القانون 09-08)' : 'politique de confidentialité (Loi 09-08)'}
                </button>
              </span>
            </label>
          </div>
        )}

        {/* Footer navigation */}
        <div className="mt-8 pt-4 border-t border-[#0D163D]/10 dark:border-white/10 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="min-h-[44px] px-4 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-sm font-medium inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isAr ? 'السابق' : 'Retour'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-[#646B82] dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
              <span>{isAr ? 'معطيات محمية' : 'Données sécurisées'}</span>
            </div>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[44px] px-6 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>{isAr ? 'التالي' : 'Continuer'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleSubmit}
              className="min-h-[44px] px-6 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
            >
              <span>{saving ? (isAr ? 'جاري الحفظ...' : 'Enregistrement...') : isAr ? 'إنهاء الإعداد' : 'Accéder à TILMID'}</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} language={language} />
    </div>
  );
};
