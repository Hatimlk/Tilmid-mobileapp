import React, { useState } from 'react';
import { Bell, CheckCircle2, MessageCircle, Mail, Smartphone } from 'lucide-react';
import { Language, NotificationPrefs, School, TargetedNotification, UserProfile } from '../types/tilmid';
import { daysUntil } from '../lib/tilmidHelpers';

interface NotificationsCenterProps {
  language: Language;
  profile: UserProfile | null;
  schools: School[];
  targetedNotifications: TargetedNotification[];
  onUpdatePrefs: (prefs: NotificationPrefs) => Promise<void>;
}

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  language,
  profile,
  schools,
  targetedNotifications,
  onUpdatePrefs,
}) => {
  const isAr = language === 'ar';
  const [prefs, setPrefs] = useState<NotificationPrefs>(
    profile?.notificationPrefs ?? {
      push: true,
      whatsapp: true,
      email: false,
      j7: true,
      j3: true,
      j1: true,
      results: true,
    }
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const followedIds = profile?.followedSchoolIds ?? ['fmp', 'ensa'];

  // Generate automatic milestone alerts for followed schools
  const autoAlerts = schools
    .filter((s) => followedIds.includes(s.id))
    .flatMap((s) =>
      s.milestones.map((m) => ({
        id: `${s.id}-${m.type}-${m.date}`,
        schoolName: s.shortName,
        title: isAr ? m.labelAr : m.labelFr,
        date: m.date,
        days: daysUntil(m.date),
      }))
    )
    .filter((a) => a.days >= 0)
    .sort((a, b) => a.days - b.days)
    .slice(0, 8);

  const handleToggle = async (key: keyof NotificationPrefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    if (profile) {
      await onUpdatePrefs(next);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    }
  };

  return (
    <div className="space-y-6 pb-4">
      <div>
        <h1 className="font-display text-2xl font-semibold">
          {isAr ? 'مركز التنبيهات والإشعارات' : 'Alertes & Notifications'}
        </h1>
        <p className="text-xs text-[#646B82] dark:text-slate-400 mt-1">
          {isAr
            ? 'تنبيهات تلقائية للمدارس التي تتابعها (الفتح، قبل 7/3/1 أيام، النتائج).'
            : 'Rappels automatiques pour tes écoles suivies : ouvertures, J-7, J-3, J-1, concours et résultats.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Feed */}
        <section className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-semibold">
            {isAr ? 'الإشعارات الأخيرة والقادمة' : 'Alertes actives & annonces ciblées'}
          </h2>

          {targetedNotifications.map((n) => (
            <div
              key={n.id}
              className="rounded-2xl bg-gradient-to-br from-[#040FD9] to-[#030A7A] text-white p-4 flex items-start gap-3"
            >
              <Bell className="w-5 h-5 text-[#FDE68A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">{isAr ? n.titleAr : n.titleFr}</p>
                <p className="text-xs text-white/85 mt-1">{isAr ? n.messageAr : n.messageFr}</p>
              </div>
            </div>
          ))}

          {autoAlerts.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 text-xs text-[#646B82]">
              {isAr
                ? 'تابع مدارس من الدليل لتلقي تنبيهات المواعيد.'
                : 'Suis des écoles depuis l’annuaire pour recevoir leurs alertes automatiques.'}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 divide-y divide-[#0D163D]/8 dark:divide-white/8">
              {autoAlerts.map((a) => (
                <div key={a.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]">
                      {a.schoolName} · {a.date}
                    </p>
                    <p className="text-sm font-medium mt-0.5">{a.title}</p>
                  </div>
                  <span className="text-xs font-bold tabular-nums text-[#0D163D] dark:text-[#F4F6FC]">
                    J-{a.days}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Preferences */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4 self-start">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">
              {isAr ? 'إعدادات التنبيهات' : 'Réglages des alertes'}
            </h2>
            {savedNotice && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isAr ? 'تم الحفظ' : 'Enregistré'}
              </span>
            )}
          </div>

          <div className="space-y-2.5 text-sm">
            {[
              { key: 'push', icon: Smartphone, fr: 'Notifications Push (mobile / app)', ar: 'إشعارات التطبيق (Push)' },
              { key: 'whatsapp', icon: MessageCircle, fr: 'Rappels WhatsApp TILMID', ar: 'تذكير عبر واتساب' },
              { key: 'email', icon: Mail, fr: 'Rappels par Email', ar: 'تذكير عبر البريد الإلكتروني' },
            ].map((item) => {
              const Icon = item.icon;
              const active = prefs[item.key as keyof NotificationPrefs];
              return (
                <button
                  key={item.key}
                  onClick={() => handleToggle(item.key as keyof NotificationPrefs)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] flex items-center justify-between gap-3 text-start"
                >
                  <span className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
                    <Icon className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
                    <span>{isAr ? item.ar : item.fr}</span>
                  </span>
                  <span
                    className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                      active ? 'bg-[#040FD9] dark:bg-[#4F5BFF] justify-end' : 'bg-[#646B82]/30 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#0D163D]/10 dark:border-white/10 space-y-2">
            <p className="text-xs font-medium text-[#646B82]">
              {isAr ? 'توقيت التنبيهات' : 'Déclencheurs automatiques'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'j7', label: 'J-7' },
                { key: 'j3', label: 'J-3' },
                { key: 'j1', label: 'J-1' },
                { key: 'results', label: isAr ? 'النتائج' : 'Résultats' },
              ].map((trigger) => {
                const k = trigger.key as keyof NotificationPrefs;
                return (
                  <button
                    key={trigger.key}
                    onClick={() => handleToggle(k)}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium transition-colors ${
                      prefs[k]
                        ? 'bg-[#040FD9]/10 border-[#040FD9] text-[#040FD9] dark:bg-[#4F5BFF]/20 dark:border-[#7A86FF] dark:text-[#98A2FF]'
                        : 'border-[#0D163D]/15 dark:border-white/15 text-[#646B82]'
                    }`}
                  >
                    {trigger.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
