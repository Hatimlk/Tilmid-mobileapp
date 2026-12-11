import React, { useState } from 'react';
import {
  User,
  Globe,
  Moon,
  Sun,
  Users,
  ShieldCheck,
  LogOut,
  Trash2,
  CheckCircle2,
  Copy,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import { BAC_STREAMS, MOROCCO_CITIES, UI_STRINGS } from '../data/i18n';
import {
  BacStreamId,
  Language,
  OfflineSyncMeta,
  ParentLink,
  School,
  UserProfile,
} from '../types/tilmid';
import { PrivacyModal } from './PrivacyModal';
import { TilmidSocialLinks } from './TilmidSocialLinks';

interface ProfileSettingsProps {
  language: Language;
  onToggleLanguage: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  profile: UserProfile | null;
  schools: School[];
  parentLink: ParentLink | null;
  offlineMeta?: OfflineSyncMeta | null;
  isOnline?: boolean;
  onSyncOffline?: () => Promise<void>;
  onSaveProfile: (updates: Partial<UserProfile>) => Promise<void>;
  onCreateParentInvite: (parentEmail: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onSelectSchool: (school: School) => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({
  language,
  onToggleLanguage,
  darkMode,
  onToggleDarkMode,
  profile,
  schools,
  parentLink,
  offlineMeta,
  isOnline = true,
  onSyncOffline,
  onSaveProfile,
  onCreateParentInvite,
  onSignOut,
  onDeleteAccount,
  onSelectSchool,
}) => {
  const isAr = language === 'ar';
  const t = UI_STRINGS[language];

  const [firstName, setFirstName] = useState(profile?.firstName || '');
  const [lastName, setLastName] = useState(profile?.lastName || '');
  const [city, setCity] = useState(profile?.city || 'Casablanca');
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || '+2126');
  const [bacStream, setBacStream] = useState<BacStreamId>(profile?.bacStream || 'pc');
  const [regionalGrade, setRegionalGrade] = useState(String(profile?.regionalGrade ?? 14));
  const [nationalGrade, setNationalGrade] = useState(String(profile?.nationalGradeEstimate ?? 15));
  const [generalGrade, setGeneralGrade] = useState(String(profile?.generalGradeEstimate ?? 14.5));
  const [partnerCode, setPartnerCode] = useState(profile?.partnerCode || '');

  const [parentEmail, setParentEmail] = useState(parentLink?.parentEmail || '');
  const [saving, setSaving] = useState(false);
  const [syncingOffline, setSyncingOffline] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const followedSchools = schools.filter((s) => profile?.followedSchoolIds.includes(s.id));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      await onSaveProfile({
        firstName: firstName.trim().slice(0, 60),
        lastName: lastName.trim().slice(0, 60),
        city,
        whatsapp: whatsapp.trim().slice(0, 24),
        bacStream,
        regionalGrade: Number(regionalGrade) || 12,
        nationalGradeEstimate: Number(nationalGrade) || 12,
        generalGradeEstimate: Number(generalGrade) || 12,
        partnerCode: partnerCode.trim().slice(0, 40),
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">{t.profileSettings}</h1>
        {savedToast && (
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" />
            {isAr ? 'تم الحفظ' : 'Profil mis à jour'}
          </span>
        )}
      </div>

      {/* Preferences quick bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={onToggleLanguage}
          className="min-h-[52px] px-4 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 flex items-center justify-between text-sm font-medium"
        >
          <span className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>{isAr ? 'اللغة (العربية / الفرنسية)' : 'Langue de l’interface'}</span>
          </span>
          <span className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]">{isAr ? 'العربية' : 'Français'}</span>
        </button>

        <button
          onClick={onToggleDarkMode}
          className="min-h-[52px] px-4 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 flex items-center justify-between text-sm font-medium"
        >
          <span className="flex items-center gap-2.5">
            {darkMode ? <Sun className="w-4 h-4 text-[#C9A24B]" /> : <Moon className="w-4 h-4 text-[#040FD9]" />}
            <span>{isAr ? 'المظهر' : 'Apparence'}</span>
          </span>
          <span className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]">
            {darkMode ? (isAr ? 'داكن' : 'Mode sombre') : isAr ? 'فاتح' : 'Mode clair'}
          </span>
        </button>
      </div>

      {profile && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Edit profile & grades */}
          <form
            onSubmit={handleSave}
            className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold flex items-center gap-2">
              <User className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
              <span>{isAr ? 'الملف الدراسي والنقط' : 'Profil scolaire & notes'}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  {isAr ? 'الاسم الشخصي' : 'Prénom'}
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  {isAr ? 'الاسم العائلي' : 'Nom'}
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  {isAr ? 'المدينة' : 'Ville'}
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
                >
                  {MOROCCO_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  WhatsApp
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  {isAr ? 'شعبة البكالوريا' : 'Filière du Bac'}
                </label>
                <select
                  value={bacStream}
                  onChange={(e) => setBacStream(e.target.value as BacStreamId)}
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
                >
                  {BAC_STREAMS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {isAr ? s.ar : s.fr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  {isAr ? 'رمز الشريك' : 'Code partenaire'}
                </label>
                <input
                  type="text"
                  value={partnerCode}
                  onChange={(e) => setPartnerCode(e.target.value.toUpperCase())}
                  placeholder="Ex: CENTRE-01"
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  {isAr ? 'الجهوي' : 'Régional'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={regionalGrade}
                  onChange={(e) => setRegionalGrade(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm font-semibold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  {isAr ? 'الوطني' : 'National'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={nationalGrade}
                  onChange={(e) => setNationalGrade(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm font-semibold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                  {isAr ? 'المعدل العام' : 'Moyenne gén.'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  value={generalGrade}
                  onChange={(e) => setGeneralGrade(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm font-semibold tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-5 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold"
            >
              {saving ? (isAr ? 'جاري الحفظ...' : 'Enregistrement...') : t.save}
            </button>
          </form>

          {/* Right column: Parent invite + Followed schools + Account */}
          <div className="lg:col-span-5 space-y-5">
            {/* Invite a Parent */}
            <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                <Users className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>{isAr ? 'دعوة ولي الأمر' : 'Inviter un parent'}</span>
              </h2>
              <p className="text-xs text-[#646B82] dark:text-slate-400">
                {isAr
                  ? 'يمكن لولي أمرك الاطلاع على ملفاتك ومواعيد المباريات (للقراءة فقط) عبر بريده الإلكتروني.'
                  : 'Permets à un parent de consulter tes candidatures et échéances en lecture seule.'}
              </p>

              <div className="flex gap-2">
                <input
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="parent@gmail.com"
                  className="flex-1 min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={() => parentEmail.trim() && onCreateParentInvite(parentEmail.trim())}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold shrink-0"
                >
                  {isAr ? 'تفعيل' : 'Inviter'}
                </button>
              </div>

              {parentLink && (
                <div className="p-3 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] text-xs flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">{parentLink.parentEmail}</p>
                    <p className="text-[#646B82] tabular-nums">
                      Code : <strong>{parentLink.inviteCode}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(parentLink.inviteCode)}
                    className="min-h-[36px] px-2.5 rounded-lg border border-[#0D163D]/15 dark:border-white/15 inline-flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </section>

            {/* Followed Schools */}
            <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold">
                {isAr ? `المدارس المتابعة (${followedSchools.length})` : `Écoles suivies (${followedSchools.length})`}
              </h2>
              {followedSchools.length === 0 ? (
                <p className="text-xs text-[#646B82]">
                  {isAr ? 'لا توجد مدارس متابعة.' : 'Aucune école suivie pour le moment.'}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {followedSchools.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => onSelectSchool(s)}
                      className="min-h-[36px] px-3 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/10 dark:border-white/10 text-xs font-medium hover:border-[#040FD9] dark:hover:border-[#7A86FF]"
                    >
                      {s.shortName}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Offline IndexedDB Cache */}
            <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>{isAr ? 'التخزين بدون أنترنت (IndexedDB)' : 'Accès hors-ligne (IndexedDB)'}</span>
              </h2>
              <p className="text-xs text-[#646B82] dark:text-slate-400">
                {isAr
                  ? 'بطاقات المدارس ومواضيع المباريات محفوظة محلياً لقراءتها في أي وقت.'
                  : 'Les fiches complètes des écoles et les sujets de concours sont stockés localement.'}
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23]">
                  <span className="text-[#646B82] dark:text-slate-400">
                    {isAr ? 'بطاقات المدارس' : 'Fiches écoles'}
                  </span>
                  <p className="font-semibold tabular-nums mt-0.5">
                    {offlineMeta?.schoolsCount ?? schools.length}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23]">
                  <span className="text-[#646B82] dark:text-slate-400">
                    {isAr ? 'المواضيع و QCM' : 'Sujets & QCM'}
                  </span>
                  <p className="font-semibold tabular-nums mt-0.5">
                    {(offlineMeta?.pastPapersCount ?? 4)} · {(offlineMeta?.qcmCount ?? 10)}
                  </p>
                </div>
              </div>

              {offlineMeta?.lastSyncedAt && (
                <p className="text-[11px] text-[#646B82] dark:text-slate-400 tabular-nums">
                  {isAr ? 'آخر مزامنة:' : 'Dernière synchronisation :'}{' '}
                  {new Date(offlineMeta.lastSyncedAt).toLocaleString(isAr ? 'ar-MA' : 'fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  ({offlineMeta.storageEngine === 'indexeddb' ? 'IndexedDB' : 'Local'})
                </p>
              )}

              {onSyncOffline && (
                <button
                  type="button"
                  disabled={!isOnline || syncingOffline}
                  onClick={async () => {
                    setSyncingOffline(true);
                    try {
                      await onSyncOffline();
                    } finally {
                      setSyncingOffline(false);
                    }
                  }}
                  className="w-full min-h-[44px] px-4 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-55 hover:bg-[#F6F8FD] dark:hover:bg-white/5"
                >
                  <RefreshCw className={`w-4 h-4 text-[#040FD9] dark:text-[#7A86FF] ${syncingOffline ? 'animate-spin' : ''}`} />
                  <span>
                    {syncingOffline
                      ? isAr
                        ? 'جاري التحديث...'
                        : 'Synchronisation...'
                      : !isOnline
                        ? isAr
                          ? 'غير متصل حالياً'
                          : 'Hors-ligne — synchronisation en attente'
                        : isAr
                          ? 'تحديث المعطيات المخزنة'
                          : 'Mettre à jour le cache hors-ligne'}
                  </span>
                </button>
              )}
            </section>

            {/* Contact & Social channels */}
            <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold">
                {isAr ? 'تواصل مع تلميذ' : 'Contacter TILMID & réseaux'}
              </h2>
              <p className="text-xs text-[#646B82] dark:text-slate-400">
                {isAr
                  ? 'لأي سؤال حول التوجيه أو المواكبة :'
                  : 'Une question ? Écris-nous ou suis nos actualités officielles :'}
              </p>
              <TilmidSocialLinks language={language} compact />
            </section>

            {/* Privacy & Account actions */}
            <section className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-3">
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#0D163D]/12 dark:border-white/12 text-xs font-medium flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>{t.privacyNote}</span>
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOut}</span>
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full min-h-[42px] px-4 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t.deleteAccount}</span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-900 space-y-2 text-xs">
                  <p className="text-red-800 dark:text-red-200 font-medium">
                    {isAr
                      ? 'تأكيد حذف حسابك وجميع معطياتك نهائياً؟'
                      : 'Confirmer la suppression définitive de ton compte et de tes données ?'}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onDeleteAccount}
                      className="flex-1 min-h-[38px] rounded-lg bg-red-600 text-white font-semibold"
                    >
                      {isAr ? 'نعم، احذف' : 'Oui, supprimer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 min-h-[38px] rounded-lg border border-red-300 dark:border-red-800"
                    >
                      {t.cancel}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} language={language} />
    </div>
  );
};
