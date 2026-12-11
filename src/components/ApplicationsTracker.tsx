import React, { useState } from 'react';
import {
  FolderKanban,
  List,
  CheckSquare,
  Square,
  Trash2,
  Upload,
  FileText,
  Award,
  Plus,
  ExternalLink,
} from 'lucide-react';
import {
  ApplicationRecord,
  ApplicationStatus,
  DocumentType,
  Language,
  School,
  UserProfile,
  VaultDocument,
} from '../types/tilmid';
import { APPLICATION_STATUS_LABELS, UI_STRINGS } from '../data/i18n';
import { sanitizeExternalUrl } from '../lib/tilmidHelpers';

interface ApplicationsTrackerProps {
  language: Language;
  profile: UserProfile | null;
  schools: School[];
  applications: ApplicationRecord[];
  documents: VaultDocument[];
  readOnlyParentMode?: boolean;
  onUpdateApplication: (appId: string, updates: Partial<ApplicationRecord>) => Promise<void>;
  onDeleteApplication: (appId: string) => Promise<void>;
  onAddApplication: (school: School) => Promise<void>;
  onUploadVaultDoc: (docType: DocumentType, file: File) => Promise<void>;
  onDeleteVaultDoc: (docId: string) => Promise<void>;
}

const STATUS_FLOW: ApplicationStatus[] = [
  'to_prepare',
  'submitted',
  'preselected',
  'written_done',
  'oral',
  'admitted',
  'waitlist',
  'rejected',
];

export const ApplicationsTracker: React.FC<ApplicationsTrackerProps> = ({
  language,
  profile,
  schools,
  applications,
  documents,
  readOnlyParentMode = false,
  onUpdateApplication,
  onDeleteApplication,
  onAddApplication,
  onUploadVaultDoc,
  onDeleteVaultDoc,
}) => {
  const isAr = language === 'ar';
  const t = UI_STRINGS[language];

  const [section, setSection] = useState<'dossiers' | 'vault'>('dossiers');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [selectedSchoolToAdd, setSelectedSchoolToAdd] = useState<string>(schools[0]?.id ?? 'fmp');
  const [uploadDocType, setUploadDocType] = useState<DocumentType>('cin');
  const [uploading, setUploading] = useState(false);

  const docLabels: Record<DocumentType, { fr: string; ar: string }> = {
    cin: { fr: 'Carte Nationale (CIN)', ar: 'البطاقة الوطنية' },
    releve_notes: { fr: 'Relevés de notes', ar: 'كشوف النقط' },
    attestation_bac: { fr: 'Attestation du Baccalauréat', ar: 'شهادة البكالوريا' },
    photo: { fr: "Photos d'identité", ar: 'صور شمسية' },
    acte_naissance: { fr: 'Acte de naissance', ar: 'عقد الازدياد' },
    autre: { fr: 'Autre justificatif', ar: 'وثيقة أخرى' },
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await onUploadVaultDoc(uploadDocType, file);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-semibold">
              {isAr ? 'متابعة ترشيحاتي' : 'Mes candidatures'}
            </h1>
            {profile?.isTilmidAccompanied && (
              <span className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF] inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                {t.accompaniedBadge}
              </span>
            )}
          </div>
          <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5">
            {readOnlyParentMode
              ? isAr
                ? 'وضع ولي الأمر (للقراءة فقط)'
                : 'Vue Parent en lecture seule'
              : isAr
                ? 'تتبع ملفاتك خطوة بخطوة واحفظ وثائقك في الخزنة الرقمية.'
                : 'Suis l’avancement de tes dossiers et centralise tes pièces justificatives.'}
          </p>
        </div>

        {!readOnlyParentMode && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 self-start">
            <button
              onClick={() => setSection('dossiers')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-medium ${
                section === 'dossiers'
                  ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF]'
                  : 'text-[#646B82] dark:text-slate-300'
              }`}
            >
              {isAr ? `الترشيحات (${applications.length})` : `Dossiers (${applications.length})`}
            </button>
            <button
              onClick={() => setSection('vault')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-medium ${
                section === 'vault'
                  ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF]'
                  : 'text-[#646B82] dark:text-slate-300'
              }`}
            >
              {isAr ? `خزنة الوثائق (${documents.length})` : `Coffre-fort (${documents.length})`}
            </button>
          </div>
        )}
      </div>

      {section === 'dossiers' && (
        <>
          {/* Quick add + List/Kanban switch */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {!readOnlyParentMode && (
              <div className="flex items-center gap-2">
                <select
                  value={selectedSchoolToAdd}
                  onChange={(e) => setSelectedSchoolToAdd(e.target.value)}
                  className="min-h-[42px] rounded-xl bg-white dark:bg-[#111936] border border-[#0D163D]/15 dark:border-white/15 px-3 text-xs flex-1 sm:w-64"
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.shortName} — {isAr ? s.nameAr : s.nameFr}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    const sc = schools.find((s) => s.id === selectedSchoolToAdd);
                    if (sc) onAddApplication(sc);
                  }}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'إضافة' : 'Ajouter'}</span>
                </button>
              </div>
            )}

            <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 self-start">
              <button
                onClick={() => setViewMode('list')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
                  viewMode === 'list'
                    ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF]'
                    : 'text-[#646B82] dark:text-slate-300'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>{isAr ? 'قائمة' : 'Liste'}</span>
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
                  viewMode === 'kanban'
                    ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF]'
                    : 'text-[#646B82] dark:text-slate-300'
                }`}
              >
                <FolderKanban className="w-3.5 h-3.5" />
                <span>Kanban</span>
              </button>
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 text-center">
              <p className="text-sm font-medium">
                {isAr
                  ? 'لم تضف أي ترشيح بعد. أضف مدرسة من القائمة أعلاه أو من الدليل.'
                  : 'Aucune candidature suivie pour le moment. Ajoute une école pour démarrer.'}
              </p>
            </div>
          ) : viewMode === 'kanban' ? (
            <div className="flex gap-3 overflow-x-auto pb-3">
              {STATUS_FLOW.map((st) => {
                const colApps = applications.filter((a) => a.status === st);
                return (
                  <div
                    key={st}
                    className="min-w-[250px] max-w-[270px] rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-3.5 flex flex-col gap-2.5 shrink-0"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold pb-2 border-b border-[#0D163D]/10 dark:border-white/10">
                      <span>{isAr ? APPLICATION_STATUS_LABELS[st].ar : APPLICATION_STATUS_LABELS[st].fr}</span>
                      <span className="tabular-nums text-[#040FD9] dark:text-[#7A86FF]">{colApps.length}</span>
                    </div>
                    {colApps.map((app) => (
                      <div
                        key={app.id}
                        className="p-3 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] border border-[#0D163D]/8 dark:border-white/8 space-y-2"
                      >
                        <p className="text-xs font-semibold">{app.schoolName}</p>
                        {app.dossierNumber && (
                          <p className="text-[11px] text-[#646B82] tabular-nums">
                            N° {app.dossierNumber}
                          </p>
                        )}
                        {!readOnlyParentMode && (
                          <select
                            value={app.status}
                            onChange={(e) =>
                              onUpdateApplication(app.id, {
                                status: e.target.value as ApplicationStatus,
                              })
                            }
                            className="w-full min-h-[34px] rounded-lg border border-[#0D163D]/15 dark:border-white/15 bg-white dark:bg-[#111936] px-2 text-[11px]"
                          >
                            {STATUS_FLOW.map((opt) => (
                              <option key={opt} value={opt}>
                                {isAr ? APPLICATION_STATUS_LABELS[opt].ar : APPLICATION_STATUS_LABELS[opt].fr}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => {
                const schoolObj = schools.find((s) => s.id === app.schoolId);
                const requiredDocs = schoolObj
                  ? isAr
                    ? schoolObj.requiredDocsAr
                    : schoolObj.requiredDocsFr
                  : ['CIN', 'Bac'];

                return (
                  <div
                    key={app.id}
                    className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#040FD9] dark:text-[#7A86FF] font-semibold">
                          {isAr
                            ? APPLICATION_STATUS_LABELS[app.status].ar
                            : APPLICATION_STATUS_LABELS[app.status].fr}
                          {schoolObj ? ` · ${schoolObj.platform}` : ''}
                        </p>
                        <h3 className="font-display text-lg font-semibold mt-0.5">
                          {app.schoolName}
                        </h3>
                      </div>

                      {!readOnlyParentMode && (
                        <div className="flex items-center gap-2">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              onUpdateApplication(app.id, {
                                status: e.target.value as ApplicationStatus,
                              })
                            }
                            className="min-h-[40px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD] dark:bg-[#090E23] px-3 text-xs font-medium"
                          >
                            {STATUS_FLOW.map((opt) => (
                              <option key={opt} value={opt}>
                                {isAr ? APPLICATION_STATUS_LABELS[opt].ar : APPLICATION_STATUS_LABELS[opt].fr}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => onDeleteApplication(app.id)}
                            aria-label={isAr ? 'حذف' : 'Supprimer'}
                            className="min-h-[40px] min-w-[40px] rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {app.advisorNote && (
                      <div className="p-3 rounded-xl bg-[#040FD9]/8 dark:bg-[#4F5BFF]/15 border border-[#040FD9]/20 dark:border-[#7A86FF]/30 text-xs">
                        <span className="font-semibold text-[#040FD9] dark:text-[#7A86FF]">
                          {isAr ? 'ملاحظة مستشار TILMID: ' : 'Suivi conseiller TILMID : '}
                        </span>
                        <span>{app.advisorNote}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                          {isAr ? 'رقم الملف / الترشيح' : 'Numéro de dossier'}
                        </label>
                        <input
                          type="text"
                          disabled={readOnlyParentMode}
                          defaultValue={app.dossierNumber ?? ''}
                          onBlur={(e) => {
                            if (e.target.value !== (app.dossierNumber ?? '')) {
                              onUpdateApplication(app.id, { dossierNumber: e.target.value.slice(0, 80) });
                            }
                          }}
                          placeholder="Ex: CURSUS-2027-88412"
                          className="w-full min-h-[40px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs tabular-nums"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-[#646B82] mb-1">
                          {isAr ? 'ملاحظات شخصية' : 'Notes personnelles'}
                        </label>
                        <input
                          type="text"
                          disabled={readOnlyParentMode}
                          defaultValue={app.notes ?? ''}
                          onBlur={(e) => {
                            if (e.target.value !== (app.notes ?? '')) {
                              onUpdateApplication(app.id, { notes: e.target.value.slice(0, 1000) });
                            }
                          }}
                          placeholder={isAr ? 'تذكير أو كلمة مرور...' : 'Rappel, identifiant...'}
                          className="w-full min-h-[40px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
                        />
                      </div>
                    </div>

                    {/* Checklist */}
                    <div>
                      <p className="text-[11px] font-medium text-[#646B82] mb-2">
                        {isAr ? 'قائمة الوثائق المطلوبة' : 'Checklist des documents'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {requiredDocs.map((docName) => {
                          const checked = (app.checkedDocs ?? []).includes(docName);
                          return (
                            <button
                              key={docName}
                              type="button"
                              disabled={readOnlyParentMode}
                              onClick={() => {
                                const current = app.checkedDocs ?? [];
                                const next = checked
                                  ? current.filter((d) => d !== docName)
                                  : [...current, docName].slice(0, 20);
                                onUpdateApplication(app.id, { checkedDocs: next });
                              }}
                              className={`min-h-[36px] px-3 rounded-xl border text-xs inline-flex items-center gap-1.5 transition-colors ${
                                checked
                                  ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                                  : 'border-[#0D163D]/12 dark:border-white/12 text-[#646B82]'
                              }`}
                            >
                              {checked ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                              <span>{docName}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Coffre-fort de documents */}
      {section === 'vault' && !readOnlyParentMode && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4">
            <h2 className="font-display text-lg font-semibold">
              {isAr ? 'إيداع وثيقة في الخزنة' : 'Déposer une pièce justificative'}
            </h2>
            <p className="text-xs text-[#646B82] dark:text-slate-400">
              {isAr
                ? 'ارفع وثائقك مرة واحدة لتكون جاهزة لجميع ملفات الترشيح.'
                : 'Téléverse une fois ta CIN, tes relevés de notes ou ton attestation du bac pour les retrouver à tout moment.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={uploadDocType}
                onChange={(e) => setUploadDocType(e.target.value as DocumentType)}
                className="min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD] dark:bg-[#090E23] px-3 text-xs sm:w-64"
              >
                {Object.entries(docLabels).map(([k, v]) => (
                  <option key={k} value={k}>
                    {isAr ? v.ar : v.fr}
                  </option>
                ))}
              </select>

              <label className="min-h-[44px] px-4 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>
                  {uploading
                    ? isAr
                      ? 'جاري الرفع...'
                      : 'Envoi en cours...'
                    : isAr
                      ? 'اختر ملفاً (PDF / صورة)'
                      : 'Choisir un fichier (PDF / Image)'}
                </span>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  disabled={uploading}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 divide-y divide-[#0D163D]/8 dark:divide-white/8">
            {documents.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#646B82]">
                {isAr ? 'خزنة الوثائق فارغة حالياً.' : 'Ton coffre-fort est vide pour le moment.'}
              </div>
            ) : (
              documents.map((d) => (
                <div key={d.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] flex items-center justify-center text-[#040FD9] dark:text-[#7A86FF] shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]">
                        {isAr ? docLabels[d.docType].ar : docLabels[d.docType].fr}
                      </p>
                      <p className="text-sm font-medium truncate">{d.fileName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {d.storageUrl && (
                      <a
                        href={sanitizeExternalUrl(d.storageUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[40px] px-3 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs font-medium inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isAr ? 'فتح' : 'Ouvrir'}</span>
                      </a>
                    )}
                    <button
                      onClick={() => onDeleteVaultDoc(d.id)}
                      className="min-h-[40px] min-w-[40px] rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
