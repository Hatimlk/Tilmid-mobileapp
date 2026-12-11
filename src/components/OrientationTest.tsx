import React, { useState } from 'react';
import { Compass, Sparkles, RotateCcw, ArrowRight, AlertCircle } from 'lucide-react';
import { ORIENTATION_QUESTIONS } from '../data/extraData';
import { DOMAIN_LABELS } from '../data/i18n';
import { Language, School, SchoolDomain, UserProfile } from '../types/tilmid';

interface OrientationTestProps {
  language: Language;
  profile: UserProfile | null;
  schools: School[];
  onSelectSchool: (school: School) => void;
}

interface AiOrientationResult {
  summary: string;
  topDomains: { domain: string; reason: string }[];
  recommendedSchools: { schoolId: string; compatibility: number; explanation: string }[];
}

export const OrientationTest: React.FC<OrientationTestProps> = ({
  language,
  profile,
  schools,
  onSelectSchool,
}) => {
  const isAr = language === 'ar';
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiResult, setAiResult] = useState<AiOrientationResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const total = ORIENTATION_QUESTIONS.length;
  const currentQ = ORIENTATION_QUESTIONS[currentIdx];

  const computeLocalDomains = (): { domain: SchoolDomain; score: number }[] => {
    const scores: Partial<Record<SchoolDomain, number>> = {};
    for (const q of ORIENTATION_QUESTIONS) {
      const selectedVal = answers[q.id];
      const opt = q.options.find((o) => o.value === selectedVal);
      if (opt) {
        for (const [dom, w] of Object.entries(opt.domainWeights)) {
          const d = dom as SchoolDomain;
          scores[d] = (scores[d] || 0) + (w || 0);
        }
      }
    }
    return (Object.entries(scores) as [SchoolDomain, number][])
      .map(([domain, score]) => ({ domain, score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  };

  const handleSelectOption = async (val: string) => {
    const nextAnswers = { ...answers, [currentQ.id]: val };
    setAnswers(nextAnswers);

    if (currentIdx < total - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      setCompleted(true);
      await fetchAiRecommendations(nextAnswers);
    }
  };

  const fetchAiRecommendations = async (finalAnswers: Record<string, string>) => {
    setLoadingAi(true);
    setAiError(null);
    try {
      const schoolsSummary = schools.map((s) => ({
        id: s.id,
        shortName: s.shortName,
        nameFr: s.nameFr,
        type: s.type,
        domain: s.domain,
        cities: s.cities.slice(0, 4),
        acceptedStreams: s.acceptedStreams,
        feesMax: s.feesNumericMax,
        thresholdSample: s.thresholdsByStream[0]?.threshold2025Example ?? null,
      }));

      const res = await fetch('/api/ai/orientation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: finalAnswers,
          studentContext: profile
            ? {
                bacStream: profile.bacStream,
                regionalGrade: profile.regionalGrade,
                nationalGradeEstimate: profile.nationalGradeEstimate,
                generalGradeEstimate: profile.generalGradeEstimate,
                budgetType: profile.budgetType,
                preferredCities: profile.preferredCities,
              }
            : { bacStream: 'pc', budgetType: 'public_only' },
          schoolsSummary,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur serveur IA');
      }
      setAiResult(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Erreur recommandation IA');
    } finally {
      setLoadingAi(false);
    }
  };

  const resetTest = () => {
    setAnswers({});
    setCurrentIdx(0);
    setCompleted(false);
    setAiResult(null);
    setAiError(null);
  };

  if (completed) {
    const localTop = computeLocalDomains();
    return (
      <div className="space-y-6 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold">
              {isAr ? 'نتائج اختبار التوجيه' : 'Ton bilan d’orientation TILMID'}
            </h1>
            <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5">
              {isAr ? 'مخصص لشعبتك ونقطك' : 'Adapté à ta filière, tes notes et tes choix'}
            </p>
          </div>
          <button
            onClick={resetTest}
            className="min-h-[42px] px-3.5 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'إعادة الاختبار' : 'Refaire'}</span>
          </button>
        </div>

        {/* Top 3 Domains (always available instantly) */}
        <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>{isAr ? 'أبرز 3 مجالات تناسبك' : 'Tes 3 domaines conseillés'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(aiResult?.topDomains?.length
              ? aiResult.topDomains
              : localTop.map((d) => ({
                  domain: isAr ? DOMAIN_LABELS[d.domain].ar : DOMAIN_LABELS[d.domain].fr,
                  reason: isAr
                    ? 'متوافق مع اختياراتك وميولاتك.'
                    : 'Forte affinité détectée selon tes réponses.',
                }))
            ).map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/8 dark:border-white/8"
              >
                <p className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]">0{idx + 1}</p>
                <h3 className="font-semibold text-sm mt-1">{item.domain}</h3>
                <p className="text-xs text-[#646B82] dark:text-slate-400 mt-1.5 leading-relaxed">
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Gemini AI deep analysis */}
        <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#040FD9] dark:text-[#7A86FF]" />
            <h2 className="font-display text-lg font-semibold">
              {isAr ? 'توصيات الذكاء الاصطناعي للمدارس' : 'Recommandations IA personnalisées'}
            </h2>
          </div>

          {loadingAi && (
            <div className="p-6 text-center text-sm text-[#646B82]">
              {isAr
                ? 'يقوم Tilmid AI بتحليل إجاباتك وشعبتك...'
                : 'Tilmid AI analyse ton profil et tes notes...'}
            </div>
          )}

          {aiError && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">{aiError}</p>
                <p className="mt-1 opacity-85">
                  {isAr
                    ? 'إليك الترتيب بناءً على حساب التوافق المحلي:'
                    : 'Voici néanmoins les écoles correspondant à tes domaines dominants :'}
                </p>
              </div>
            </div>
          )}

          {aiResult?.summary && (
            <p className="text-sm leading-relaxed text-[#0D163D]/90 dark:text-slate-200">
              {aiResult.summary}
            </p>
          )}

          <div className="space-y-3">
            {(aiResult?.recommendedSchools?.length
              ? aiResult.recommendedSchools
              : schools
                  .filter((s) => localTop.some((d) => d.domain === s.domain))
                  .slice(0, 5)
                  .map((s, i) => ({
                    schoolId: s.id,
                    compatibility: 92 - i * 5,
                    explanation: isAr ? s.descriptionAr : s.descriptionFr,
                  }))
            ).map((rec) => {
              const sc = schools.find((s) => s.id === rec.schoolId);
              if (!sc) return null;
              return (
                <button
                  key={sc.id}
                  onClick={() => onSelectSchool(sc)}
                  className="w-full p-4 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/10 dark:border-white/10 text-start hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-semibold text-base">{sc.shortName}</span>
                      <span className="text-xs text-[#646B82] truncate">
                        {isAr ? sc.nameAr : sc.nameFr}
                      </span>
                    </div>
                    <p className="text-xs text-[#646B82] dark:text-slate-300 mt-1 leading-relaxed">
                      {rec.explanation}
                    </p>
                  </div>
                  <div className="shrink-0 text-end">
                    <span className="block font-display text-lg font-bold text-[#040FD9] dark:text-[#7A86FF] tabular-nums">
                      {rec.compatibility}%
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#646B82] ms-auto mt-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-4">
      <div>
        <h1 className="font-display text-2xl font-semibold">
          {isAr ? 'اختبار التوجيه الدراسي' : "Test d'orientation post-bac"}
        </h1>
        <p className="text-xs text-[#646B82] dark:text-slate-400 mt-1">
          {isAr
            ? `السؤال ${currentIdx + 1} من ${total}`
            : `Question ${currentIdx + 1} sur ${total} · 2 minutes`}
        </p>
      </div>

      <div className="h-1.5 w-full rounded-full bg-[#0D163D]/10 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full bg-[#040FD9] dark:bg-[#4F5BFF] transition-all duration-300"
          style={{ width: `${((currentIdx + 1) / total) * 100}%` }}
        />
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-6 space-y-5">
        <h2 className="font-display text-xl font-semibold leading-snug">
          {isAr ? currentQ.questionAr : currentQ.questionFr}
        </h2>

        <div className="space-y-2.5">
          {currentQ.options.map((opt) => {
            const selected = answers[currentQ.id] === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => handleSelectOption(opt.value)}
                className={`w-full min-h-[52px] px-4 py-3 rounded-xl border text-start text-sm font-medium transition-colors ${
                  selected
                    ? 'bg-[#040FD9] text-white border-[#040FD9] dark:bg-[#4F5BFF] dark:border-[#4F5BFF]'
                    : 'border-[#0D163D]/15 dark:border-white/15 hover:border-[#040FD9] dark:hover:border-[#7A86FF] bg-[#F6F8FD]/70 dark:bg-[#090E23]'
                }`}
              >
                {isAr ? opt.labelAr : opt.labelFr}
              </button>
            );
          })}
        </div>

        {currentIdx > 0 && (
          <button
            onClick={() => setCurrentIdx((i) => i - 1)}
            className="min-h-[40px] text-xs font-medium text-[#646B82] hover:underline"
          >
            {isAr ? 'العودة للسؤال السابق' : 'Revenir à la question précédente'}
          </button>
        )}
      </div>
    </div>
  );
};
