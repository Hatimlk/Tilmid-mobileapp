import React, { useState } from 'react';
import { Award, CheckCircle2, Mail, Send } from 'lucide-react';
import { TILMID_PACKS } from '../data/extraData';
import { TILMID_BRAND } from '../data/brand';
import { CoachingRequest, Language, TilmidPack, UserProfile } from '../types/tilmid';
import { UI_STRINGS } from '../data/i18n';
import { TilmidSocialLinks } from './TilmidSocialLinks';

interface TilmidCoachingProps {
  language: Language;
  profile: UserProfile | null;
  myRequests: CoachingRequest[];
  onSubmitRequest: (
    planId: TilmidPack['id'],
    studentName: string,
    whatsapp: string,
    message: string
  ) => Promise<void>;
}

export const TilmidCoaching: React.FC<TilmidCoachingProps> = ({
  language,
  profile,
  myRequests,
  onSubmitRequest,
}) => {
  const isAr = language === 'ar';
  const t = UI_STRINGS[language];

  const [selectedPack, setSelectedPack] = useState<TilmidPack | null>(null);
  const [studentName, setStudentName] = useState(
    profile ? `${profile.firstName} ${profile.lastName}` : ''
  );
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || '+2126');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPack) return;
    setSubmitting(true);
    try {
      await onSubmitRequest(selectedPack.id, studentName, whatsapp, message);
      setSubmittedOk(true);
      setSelectedPack(null);
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoDirectUrl = `mailto:${TILMID_BRAND.email}?subject=${encodeURIComponent(
    isAr ? 'استفسار حول المواكبة — TILMID' : 'Demande d’informations accompagnement TILMID'
  )}&body=${encodeURIComponent(
    isAr
      ? `السلام عليكم، أنا ${studentName || 'تلميذ'} أرغب في معلومات حول عروض المواكبة.`
      : `Bonjour l'équipe TILMID,\n\nJe m'appelle ${studentName || 'un(e) bachelier(ère)'} et je souhaite en savoir plus sur vos formules d'accompagnement.`
  )}`;

  return (
    <div className="space-y-6 pb-4">
      <section className="rounded-2xl bg-gradient-to-br from-[#040FD9] to-[#030A7A] text-white p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-2.5">
          <p className="text-xs font-semibold text-[#FDE68A]">{t.experienceBadge}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold">
            {isAr ? 'مواكبة TILMID الكاملة' : 'Accompagnement TILMID'}
          </h1>
          <p className="text-sm text-white/88 leading-relaxed">
            {isAr
              ? 'نرافقك من اختيار الشعب والمدارس إلى التسجيل في المنصات الرسمية وتتبع النتائج حتى التسجيل النهائي.'
              : 'De l’orientation jusqu’à l’inscription finale : stratégie de vœux, dépôts sans erreur sur les plateformes et suivi de chaque concours.'}
          </p>
        </div>
        <div className="lg:col-span-4 flex flex-col gap-2">
          <a
            href={mailtoDirectUrl}
            className="min-h-[46px] px-4 rounded-xl bg-white text-[#040FD9] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95"
          >
            <Mail className="w-4 h-4" />
            <span>{TILMID_BRAND.email}</span>
          </a>
        </div>
      </section>

      {/* Official contact & social channels */}
      <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">
            {isAr ? 'تواصل مباشرة مع فريق TILMID' : 'Rejoindre et contacter TILMID'}
          </p>
          <p className="text-xs text-[#646B82] dark:text-slate-400">
            {isAr
              ? 'تابع نصائح التوجيه ومواعيد المباريات على حساباتنا الرسمية.'
              : 'Retrouve nos conseils, lives d’orientation et alertes officielles sur nos réseaux.'}
          </p>
        </div>
        <TilmidSocialLinks language={language} />
      </section>

      {submittedOk && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>
            {isAr
              ? 'تم تسجيل طلبك بنجاح! سيتواصل معك مستشار TILMID عبر الواتساب قريباً.'
              : 'Demande envoyée ! Un conseiller TILMID va te contacter rapidement sur WhatsApp.'}
          </span>
        </div>
      )}

      {/* Packs grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {TILMID_PACKS.map((pack) => (
          <div
            key={pack.id}
            className={`rounded-2xl bg-white dark:bg-[#111936] border p-5 flex flex-col justify-between gap-5 ${
              pack.recommended
                ? 'border-[#040FD9] dark:border-[#7A86FF] shadow-sm'
                : 'border-[#0D163D]/10 dark:border-white/10'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]">
                  {isAr ? pack.targetStreamsAr : pack.targetStreamsFr}
                </span>
                {pack.recommended && (
                  <span className="text-xs font-semibold text-[#C9A24B] inline-flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    {isAr ? 'الأكثر طلباً' : 'Populaire'}
                  </span>
                )}
              </div>

              <h2 className="font-display text-xl font-semibold">
                {isAr ? pack.nameAr : pack.nameFr}
              </h2>
              <p className="text-xs text-[#646B82] dark:text-slate-300">
                {isAr ? pack.taglineAr : pack.taglineFr}
              </p>

              <ul className="space-y-2 pt-2 border-t border-[#0D163D]/8 dark:border-white/8">
                {(isAr ? pack.featuresAr : pack.featuresFr).map((feat, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => {
                setSelectedPack(pack);
                setSubmittedOk(false);
              }}
              className={`w-full min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-opacity hover:opacity-95 ${
                pack.recommended
                  ? 'bg-[#040FD9] dark:bg-[#4F5BFF] text-white'
                  : 'bg-[#040FD9]/10 text-[#040FD9] dark:bg-white/10 dark:text-white'
              }`}
            >
              {isAr ? 'اختر هذا العرض' : 'Choisir cette formule'}
            </button>
          </div>
        ))}
      </div>

      {/* Request Form Modal / Inline Drawer */}
      {selectedPack && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white dark:bg-[#111936] border border-[#040FD9] dark:border-[#7A86FF] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">
              {isAr ? `طلب ${selectedPack.nameAr}` : `Demande : ${selectedPack.nameFr}`}
            </h3>
            <button
              type="button"
              onClick={() => setSelectedPack(null)}
              className="text-xs text-[#646B82] hover:underline"
            >
              {t.cancel}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#646B82] mb-1">
                {isAr ? 'الاسم الكامل' : 'Nom complet'}
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#646B82] mb-1">
                {isAr ? 'رقم الواتساب' : 'WhatsApp'}
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#646B82] mb-1">
              {isAr ? 'أهدافك أو أسئلتك (اختياري)' : 'Tes objectifs / écoles visées (optionnel)'}
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[46px] px-6 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>
              {submitting
                ? isAr
                  ? 'جاري الإرسال...'
                  : 'Envoi...'
                : isAr
                  ? 'إرسال الطلب'
                  : 'Envoyer ma demande'}
            </span>
          </button>
        </form>
      )}

      {/* Existing Requests */}
      {myRequests.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-3">
          <h3 className="text-sm font-semibold">
            {isAr ? 'طلباتك السابقة' : 'Tes demandes d’accompagnement'}
          </h3>
          <div className="divide-y divide-[#0D163D]/8 dark:divide-white/8 text-xs">
            {myRequests.map((req) => (
              <div key={req.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold uppercase text-[#040FD9] dark:text-[#7A86FF]">{req.planId}</p>
                  <p className="text-[#646B82]">{req.whatsapp}</p>
                </div>
                <span className="font-medium capitalize">{req.status}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
