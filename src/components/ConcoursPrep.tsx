import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Clock,
  Download,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  RefreshCw,
  Search,
  X,
  HardDrive,
} from 'lucide-react';
import { PAST_PAPERS, QCM_BANK } from '../data/extraData';
import { Language, PastPaperItem, QcmQuestion } from '../types/tilmid';

interface ConcoursPrepProps {
  language: Language;
  pastPapers?: PastPaperItem[];
  qcmBank?: QcmQuestion[];
  lastSyncedAt?: string | null;
  isOnline?: boolean;
  onSyncOffline?: () => Promise<void>;
}

export const ConcoursPrep: React.FC<ConcoursPrepProps> = ({
  language,
  pastPapers = PAST_PAPERS,
  qcmBank = QCM_BANK,
  lastSyncedAt,
  isOnline = true,
  onSyncOffline,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'qcm' | 'papers'>('qcm');
  const [category, setCategory] = useState<'all' | QcmQuestion['category']>('all');
  const [paperQuery, setPaperQuery] = useState('');
  const [activePaper, setActivePaper] = useState<PastPaperItem | null>(null);
  const [readerLang, setReaderLang] = useState<Language>(language);
  const [syncing, setSyncing] = useState(false);

  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setReaderLang(language);
  }, [language]);

  const filteredQuestions = useMemo(
    () => qcmBank.filter((q) => category === 'all' || q.category === category),
    [qcmBank, category]
  );

  const filteredPapers = useMemo(() => {
    const q = paperQuery.trim().toLowerCase();
    if (!q) return pastPapers;
    return pastPapers.filter((p) => {
      const hay = `${p.concours} ${p.titleFr} ${p.titleAr} ${p.subjects} ${p.year}`.toLowerCase();
      return hay.includes(q);
    });
  }, [pastPapers, paperQuery]);

  useEffect(() => {
    if (!quizStarted || quizFinished) return;
    if (secondsLeft <= 0) {
      setQuizFinished(true);
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [quizStarted, quizFinished, secondsLeft]);

  const startQuiz = () => {
    setUserAnswers({});
    setSecondsLeft(Math.max(45, filteredQuestions.length * 45));
    setQuizFinished(false);
    setQuizStarted(true);
  };

  const score = filteredQuestions.reduce(
    (acc, q) => (userAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const getPaperBody = (paper: PastPaperItem, lang: Language) =>
    lang === 'ar' && paper.summaryContentAr ? paper.summaryContentAr : paper.summaryContent;

  const downloadPaper = (paper: PastPaperItem) => {
    const content = getPaperBody(paper, readerLang);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${paper.id}-tilmid.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleManualSync = async () => {
    if (!onSyncOffline || !isOnline || syncing) return;
    setSyncing(true);
    try {
      await onSyncOffline();
    } finally {
      setSyncing(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formattedSyncDate = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleDateString(isAr ? 'ar-MA' : 'fr-FR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">
            {isAr ? 'الاستعداد للمباريات' : 'Préparation aux concours'}
          </h1>
          <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF] shrink-0" />
            <span className="tabular-nums">
              {isAr
                ? `متاح بدون أنترنت: ${pastPapers.length} مواضيع و ${qcmBank.length} سؤال QCM`
                : `Disponible hors-ligne : ${pastPapers.length} dossiers sujets · ${qcmBank.length} QCM`}
            </span>
            {formattedSyncDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {isAr ? `تحديث: ${formattedSyncDate}` : `Sync : ${formattedSyncDate}`}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          {onSyncOffline && isOnline && (
            <button
              type="button"
              onClick={handleManualSync}
              disabled={syncing}
              title={isAr ? 'تحديث الذاكرة المحلية' : 'Mettre à jour le cache hors-ligne'}
              className="min-h-[40px] px-3 rounded-xl border border-[#0D163D]/12 dark:border-white/12 bg-white dark:bg-[#111936] text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF] ${syncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isAr ? 'تحديث' : 'Sync'}</span>
            </button>
          )}

          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10">
            <button
              onClick={() => setTab('qcm')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium ${
                tab === 'qcm'
                  ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white'
                  : 'text-[#646B82]'
              }`}
            >
              {isAr ? 'تدريب QCM' : 'QCM chronométrés'}
            </button>
            <button
              onClick={() => setTab('papers')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium ${
                tab === 'papers'
                  ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white'
                  : 'text-[#646B82]'
              }`}
            >
              {isAr ? 'مواضيع سابقة' : 'Anciens sujets'}
            </button>
          </div>
        </div>
      </div>

      {/* Visual study header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl overflow-hidden bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 h-36 relative">
          <img
            src="/src/assets/images/tilmid_medicine_1797003751303.jpg"
            alt={isAr ? 'تحضير الطب' : 'Préparation concours Médecine'}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030A7A]/90 via-[#040FD9]/30 to-transparent p-4 flex items-end">
            <p className="text-sm font-semibold text-white">
              {isAr ? 'الطب والصيدلة · FMP / FMD' : 'Médecine & Pharmacie (FMP / FMD)'}
            </p>
          </div>
        </div>
        <div className="rounded-2xl overflow-hidden bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 h-36 relative">
          <img
            src="/src/assets/images/tilmid_engineering_1797003750104.jpg"
            alt={isAr ? 'تحضير الهندسة والمعمار' : 'Préparation concours ENSA, ENSAM et ENA'}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030A7A]/90 via-[#040FD9]/30 to-transparent p-4 flex items-end">
            <p className="text-sm font-semibold text-white">
              {isAr ? 'الهندسة والمعمار · ENSA / ENSAM / ENA' : 'Ingénierie & Architecture (ENSA / ENSAM / ENA)'}
            </p>
          </div>
        </div>
      </div>

      {tab === 'qcm' && (
        <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', fr: 'Tous', ar: 'الكل' },
                { id: 'medecine', fr: 'Médecine', ar: 'الطب' },
                { id: 'ingenierie', fr: 'ENSA / ENSAM', ar: 'الهندسة' },
                { id: 'commerce', fr: 'TAFEM / ENCG', ar: 'التجارة' },
                { id: 'architecture', fr: 'ENA Archi', ar: 'المعمار' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  disabled={quizStarted && !quizFinished}
                  onClick={() => setCategory(cat.id as 'all' | QcmQuestion['category'])}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-medium border ${
                    category === cat.id
                      ? 'bg-[#040FD9]/12 border-[#040FD9] text-[#040FD9] dark:bg-[#4F5BFF]/20 dark:border-[#7A86FF] dark:text-white'
                      : 'border-[#0D163D]/12 dark:border-white/12 text-[#646B82]'
                  }`}
                >
                  {isAr ? cat.ar : cat.fr}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {quizStarted && (
                <span className="text-sm font-bold tabular-nums inline-flex items-center gap-1.5 text-[#040FD9] dark:text-[#7A86FF]">
                  <Clock className="w-4 h-4" />
                  {formatTime(secondsLeft)}
                </span>
              )}
              {!quizStarted ? (
                <button
                  onClick={startQuiz}
                  className="min-h-[42px] px-4 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Play className="w-4 h-4" />
                  <span>{isAr ? 'ابدأ التمرين' : 'Lancer le QCM'}</span>
                </button>
              ) : (
                <button
                  onClick={startQuiz}
                  className="min-h-[42px] px-3 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إعادة' : 'Recommencer'}</span>
                </button>
              )}
            </div>
          </div>

          {!quizStarted ? (
            <p className="text-sm text-[#646B82] dark:text-slate-300">
              {isAr
                ? `اختر التخصص واضغط على "ابدأ التمرين" لحل ${filteredQuestions.length} أسئلة في وقت محدد (يعمل بدون أنترنت).`
                : `Sélectionne un concours puis clique sur « Lancer le QCM » (${filteredQuestions.length} questions, 45 s/question — accessible hors-ligne).`}
            </p>
          ) : (
            <div className="space-y-5">
              {quizFinished && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-[#040FD9] to-[#030A7A] text-white flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#FDE68A] font-semibold">
                      {isAr ? 'النتيجة النهائية' : 'Score final'}
                    </p>
                    <p className="font-display text-2xl font-bold tabular-nums">
                      {score} / {filteredQuestions.length}
                    </p>
                  </div>
                  <span className="text-xs tabular-nums font-semibold">
                    {filteredQuestions.length > 0
                      ? Math.round((score / filteredQuestions.length) * 100)
                      : 0}
                    %
                  </span>
                </div>
              )}

              {filteredQuestions.map((q, qIdx) => {
                const chosen = userAnswers[q.id];
                const opts = isAr ? q.optionsAr : q.optionsFr;
                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/8 dark:border-white/8 space-y-3"
                  >
                    <p className="text-sm font-semibold">
                      {qIdx + 1}. {isAr ? q.questionAr : q.questionFr}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {opts.map((opt, idx) => {
                        const isSelected = chosen === idx;
                        const isCorrect = idx === q.correctIndex;
                        let style =
                          'border-[#0D163D]/15 dark:border-white/15 bg-white dark:bg-[#111936]';
                        if (quizFinished) {
                          if (isCorrect)
                            style =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-200';
                          else if (isSelected)
                            style =
                              'border-red-500 bg-red-50 dark:bg-red-950/35 text-red-800 dark:text-red-200';
                        } else if (isSelected) {
                          style = 'border-[#040FD9] bg-[#040FD9]/12 text-[#040FD9] dark:border-[#7A86FF] dark:bg-[#4F5BFF]/20 dark:text-white';
                        }

                        return (
                          <button
                            key={idx}
                            disabled={quizFinished}
                            onClick={() => setUserAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs text-start font-medium flex items-center justify-between gap-2 ${style}`}
                          >
                            <span>{opt}</span>
                            {quizFinished && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                            {quizFinished && isSelected && !isCorrect && (
                              <XCircle className="w-4 h-4 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {quizFinished && (
                      <p className="text-xs text-[#646B82] dark:text-slate-300 pt-1">
                        <strong>{isAr ? 'التوضيح: ' : 'Correction : '}</strong>
                        {isAr ? q.explanationAr : q.explanationFr}
                      </p>
                    )}
                  </div>
                );
              })}

              {!quizFinished && (
                <button
                  onClick={() => setQuizFinished(true)}
                  className="w-full min-h-[46px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold"
                >
                  {isAr ? 'عرض النتيجة والتصحيح' : 'Valider et voir la correction'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'papers' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#646B82] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="text"
              value={paperQuery}
              onChange={(e) => setPaperQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث في المواضيع المخزنة (الطب، ENSA، TAFEM، ENA)...'
                  : 'Rechercher un sujet hors-ligne (Médecine, ENSA, TAFEM, ENA)...'
              }
              className="w-full min-h-[46px] ps-10 pe-4 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/12 dark:border-white/12 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPapers.map((paper) => (
              <div
                key={paper.id}
                className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]">
                    {paper.concours} · {paper.year}
                  </p>
                  <h3 className="font-display text-lg font-semibold mt-1">
                    {isAr ? paper.titleAr : paper.titleFr}
                  </h3>
                  <p className="text-xs text-[#646B82] dark:text-slate-400 mt-1">{paper.subjects}</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setReaderLang(language);
                      setActivePaper(paper);
                    }}
                    className="min-h-[44px] px-3 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>{isAr ? 'قراءة الموضوع' : 'Consulter'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadPaper(paper)}
                    className="min-h-[44px] px-3 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F6F8FD] dark:hover:bg-white/5"
                  >
                    <Download className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF] shrink-0" />
                    <span>{isAr ? 'تحميل (.txt)' : 'Télécharger'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Offline Past Paper Reader Modal */}
      {activePaper && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
            <div className="p-5 border-b border-[#0D163D]/10 dark:border-white/10 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]">
                  {activePaper.concours} · {activePaper.year}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-semibold mt-1">
                  {readerLang === 'ar' ? activePaper.titleAr : activePaper.titleFr}
                </h2>
                <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5">
                  {activePaper.subjects}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePaper(null)}
                aria-label={isAr ? 'إغلاق' : 'Fermer'}
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#646B82] hover:bg-[#F6F8FD] dark:hover:bg-white/10 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              {activePaper.summaryContentAr && (
                <div className="flex items-center justify-between gap-2 text-xs text-[#646B82] dark:text-slate-400">
                  <span>
                    {isAr ? 'متاح للقراءة بدون أنترنت (IndexedDB)' : 'Consultation hors-ligne active (IndexedDB)'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReaderLang((l) => (l === 'fr' ? 'ar' : 'fr'))}
                    className="min-h-[36px] px-3 rounded-lg border border-[#0D163D]/15 dark:border-white/15 font-medium text-[#040FD9] dark:text-[#7A86FF]"
                  >
                    {readerLang === 'fr' ? 'عرض النسخة العربية' : 'Version française'}
                  </button>
                </div>
              )}

              <div
                dir={readerLang === 'ar' ? 'rtl' : 'ltr'}
                className="p-4 sm:p-5 rounded-2xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/8 dark:border-white/8 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-[#0D163D] dark:text-slate-200"
              >
                {getPaperBody(activePaper, readerLang)}
              </div>
            </div>

            <div className="p-4 border-t border-[#0D163D]/10 dark:border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => downloadPaper(activePaper)}
                className="min-h-[44px] px-4 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs font-semibold inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>{isAr ? 'تحميل الملف (.txt)' : 'Télécharger (.txt)'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePaper(null)}
                className="min-h-[44px] px-5 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold"
              >
                {isAr ? 'إغلاق' : 'Fermer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

