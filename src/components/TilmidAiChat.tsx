import React, { useState } from 'react';
import { Send, Sparkles, Info } from 'lucide-react';
import { ChatMessage, Language, School, UserProfile } from '../types/tilmid';

interface TilmidAiChatProps {
  language: Language;
  profile: UserProfile | null;
  schools: School[];
}

export const TilmidAiChat: React.FC<TilmidAiChatProps> = ({ language, profile, schools }) => {
  const isAr = language === 'ar';
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: isAr
        ? 'مرحباً! أنا مساعد تلميذ الذكي (Tilmid AI). اسألني بالعربية، الفرنسية أو الدارجة حول المدارس العليا، العتبات، والمباريات بالمغرب.'
        : 'Salam ! Je suis Tilmid AI. Pose-moi tes questions en français, en arabe ou en darija sur les écoles marocaines, les concours, les seuils et les démarches.',
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const suggestions = isAr
    ? [
        'شنو المدارس المتاحة بباك علوم فيزيائية ومعدل 15؟',
        'كيفاش كدوز مباراة ENSA وشنو المواد ديالها؟',
        'ما هو الفرق بين CPGE و ENSA؟',
        'كيف أسجل في منحة Minhaty؟',
      ]
    : [
        'Quelles écoles avec un bac PC et 15 de moyenne ?',
        'Comment se passe le concours ENSA ?',
        'Quelle différence entre CPGE et ENSA ?',
        'Kifach ndir l’inscription f Tawjihi et Cursus Sup ?',
      ];

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput('');
    setLoading(true);

    try {
      const compactSchools = schools.map((s) => ({
        id: s.id,
        shortName: s.shortName,
        nameFr: s.nameFr,
        type: s.type,
        platform: s.platform,
        officialSource: s.officialSource,
        acceptedStreams: s.acceptedStreams,
        thresholdsExample: s.thresholdsByStream,
        examStructure: s.examStructure,
        milestonesExample: s.milestones,
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: updatedHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          studentContext: profile
            ? {
                firstName: profile.firstName,
                city: profile.city,
                bacStream: profile.bacStream,
                regionalGrade: profile.regionalGrade,
                nationalGradeEstimate: profile.nationalGradeEstimate,
                generalGradeEstimate: profile.generalGradeEstimate,
              }
            : null,
          schoolsContext: compactSchools,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur serveur Tilmid AI');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          timestamp: Date.now(),
        },
      ]);
    } catch (err) {
      const errText = err instanceof Error ? err.message : 'Erreur de connexion';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: isAr ? `تعذر الاتصال بالمساعد حالياً: ${errText}` : `Impossible de joindre Tilmid AI : ${errText}`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-190px)] min-h-[480px] rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-[#0D163D]/10 dark:border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-base font-semibold">Tilmid AI</h1>
            <p className="text-[11px] text-[#646B82] dark:text-slate-400">
              {isAr ? 'عربية · فرنسية · دارجة' : 'Français · Arabe · Darija'}
            </p>
          </div>
        </div>
        <span className="text-[11px] text-[#646B82] dark:text-slate-400 hidden sm:inline-flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
          {isAr ? 'راجع دائماً الموقع الرسمي' : 'Vérifie toujours les sites officiels'}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF]'
                  : 'bg-[#F6F8FD] dark:bg-[#090E23] text-[#0D163D] dark:text-[#F4F6FC] border border-[#0D163D]/8 dark:border-white/8'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-3 text-xs text-[#646B82] bg-[#F6F8FD] dark:bg-[#090E23]">
              {isAr ? 'يكتب Tilmid AI...' : 'Tilmid AI rédige sa réponse...'}
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      <div className="px-4 py-2 border-t border-[#0D163D]/8 dark:border-white/8 flex items-center gap-2 overflow-x-auto">
        {suggestions.map((s, idx) => (
          <button
            key={idx}
            onClick={() => sendMessage(s)}
            className="min-h-[36px] px-3 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/10 dark:border-white/10 text-xs whitespace-nowrap shrink-0 hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 border-t border-[#0D163D]/10 dark:border-white/10 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isAr
              ? 'اكتب سؤالك بالعربية أو الدارجة أو الفرنسية...'
              : 'Pose ta question (FR, AR ou Darija)...'
          }
          className="flex-1 min-h-[44px] rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/12 dark:border-white/12 px-3.5 text-sm"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label={isAr ? 'إرسال' : 'Envoyer'}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white flex items-center justify-center disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
