import React, { useEffect, useState } from 'react';
import { Shield, Plus, Megaphone, Bell, Users, CheckCircle2, Award } from 'lucide-react';
import { collection, doc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Announcement,
  CoachingRequest,
  Language,
  School,
  SchoolDomain,
  SchoolType,
  TargetedNotification,
  UserProfile,
} from '../types/tilmid';
import { BAC_STREAMS, DOMAIN_LABELS, MOROCCO_CITIES } from '../data/i18n';

interface AdminDashboardProps {
  language: Language;
  schools: School[];
  onRefreshPublicData: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  language,
  schools,
  onRefreshPublicData,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'schools' | 'announcements' | 'notifications' | 'coaching' | 'partners'>('announcements');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Announcement form
  const [annTitleFr, setAnnTitleFr] = useState('');
  const [annTitleAr, setAnnTitleAr] = useState('');
  const [annBodyFr, setAnnBodyFr] = useState('');
  const [annBodyAr, setAnnBodyAr] = useState('');
  const [annSource, setAnnSource] = useState('https://www.cursussup.gov.ma');

  // Targeted notification form
  const [notifTitleFr, setNotifTitleFr] = useState('');
  const [notifTitleAr, setNotifTitleAr] = useState('');
  const [notifMsgFr, setNotifMsgFr] = useState('');
  const [notifMsgAr, setNotifMsgAr] = useState('');
  const [targetStream, setTargetStream] = useState('all');
  const [targetCity, setTargetCity] = useState('');

  // Quick School add/update
  const [schoolId, setSchoolId] = useState('');
  const [shortName, setShortName] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [schoolType, setSchoolType] = useState<SchoolType>('public');
  const [schoolDomain, setSchoolDomain] = useState<SchoolDomain>('ingenierie');
  const [officialSource, setOfficialSource] = useState('https://www.cursussup.gov.ma');

  // Coaching requests & Partner students
  const [requests, setRequests] = useState<CoachingRequest[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);

  const loadAdminLists = async () => {
    try {
      const reqSnap = await getDocs(query(collection(db, 'coachingRequests'), limit(50)));
      setRequests(reqSnap.docs.map((d) => d.data() as CoachingRequest));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'coachingRequests');
    }

    try {
      const userSnap = await getDocs(query(collection(db, 'users'), limit(100)));
      setStudents(userSnap.docs.map((d) => d.data() as UserProfile));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'users');
    }
  };

  useEffect(() => {
    if (tab === 'coaching' || tab === 'partners') {
      loadAdminLists();
    }
  }, [tab]);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `ann-${Date.now()}`;
    try {
      await setDoc(doc(db, 'announcements', id), {
        id,
        titleFr: annTitleFr.trim().slice(0, 180),
        titleAr: (annTitleAr.trim() || annTitleFr.trim()).slice(0, 180),
        bodyFr: annBodyFr.trim().slice(0, 1000),
        bodyAr: (annBodyAr.trim() || annBodyFr.trim()).slice(0, 1000),
        category: 'info' as Announcement['category'],
        officialSource: annSource.trim().slice(0, 300),
        publishedAt: new Date().toISOString().slice(0, 10),
        createdAt: serverTimestamp(),
      });
      setAnnTitleFr('');
      setAnnTitleAr('');
      setAnnBodyFr('');
      setAnnBodyAr('');
      await onRefreshPublicData();
      showToast('Annonce officielle publiée.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `announcements/${id}`);
    }
  };

  const handleSendTargetedNotif = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `notif-${Date.now()}`;
    const payload: Record<string, unknown> = {
      id,
      titleFr: notifTitleFr.trim().slice(0, 140),
      titleAr: (notifTitleAr.trim() || notifTitleFr.trim()).slice(0, 140),
      messageFr: notifMsgFr.trim().slice(0, 500),
      messageAr: (notifMsgAr.trim() || notifMsgFr.trim()).slice(0, 500),
      targetStream,
      createdAt: serverTimestamp(),
    };
    if (targetCity) payload.targetCity = targetCity;

    try {
      await setDoc(doc(db, 'targetedNotifications', id), payload);
      setNotifTitleFr('');
      setNotifTitleAr('');
      setNotifMsgFr('');
      setNotifMsgAr('');
      await onRefreshPublicData();
      showToast('Notification ciblée envoyée.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `targetedNotifications/${id}`);
    }
  };

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = schoolId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanId) return;
    try {
      await setDoc(doc(db, 'schools', cleanId), {
        id: cleanId,
        shortName: shortName.trim().slice(0, 40),
        nameFr: nameFr.trim().slice(0, 180),
        nameAr: (nameAr.trim() || nameFr.trim()).slice(0, 180),
        type: schoolType,
        domain: schoolDomain,
        cities: ['Rabat', 'Casablanca'],
        officialSource: officialSource.trim().slice(0, 300),
        lastUpdated: new Date().toISOString().slice(0, 10),
        updatedAt: serverTimestamp(),
      });
      setSchoolId('');
      setShortName('');
      setNameFr('');
      setNameAr('');
      await onRefreshPublicData();
      showToast('École enregistrée dans Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `schools/${cleanId}`);
    }
  };

  const handleUpdateRequestStatus = async (
    req: CoachingRequest,
    newStatus: CoachingRequest['status']
  ) => {
    try {
      await updateDoc(doc(db, 'coachingRequests', req.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      if (newStatus === 'active') {
        await updateDoc(doc(db, 'users', req.userId), {
          isTilmidAccompanied: true,
          tilmidPlan: req.planId,
          updatedAt: serverTimestamp(),
        });
      }
      await loadAdminLists();
      showToast('Statut mis à jour.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `coachingRequests/${req.id}`);
    }
  };

  const partnerGroups = students.reduce<Record<string, UserProfile[]>>((acc, st) => {
    const code = st.partnerCode || 'DIRECT';
    if (!acc[code]) acc[code] = [];
    acc[code].push(st);
    return acc;
  }, {});

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>{isAr ? 'لوحة تحكم الإدارة TILMID' : 'Administration TILMID'}</span>
          </h1>
          <p className="text-xs text-[#646B82] dark:text-slate-400 mt-0.5">
            {isAr
              ? 'إدارة المدارس، الإعلانات، الإشعارات الموجهة، وطلبات المواكبة.'
              : 'Gestion des écoles, annonces officielles, notifications ciblées, formules et codes partenaires.'}
          </p>
        </div>

        {statusMsg && (
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {statusMsg}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'announcements', icon: Megaphone, label: isAr ? 'الإعلانات' : 'Annonces' },
          { id: 'notifications', icon: Bell, label: isAr ? 'إشعارات موجهة' : 'Alertes ciblées' },
          { id: 'schools', icon: Plus, label: isAr ? 'المدارس' : 'Écoles' },
          { id: 'coaching', icon: Award, label: isAr ? 'طلبات المواكبة' : 'Demandes formules' },
          { id: 'partners', icon: Users, label: isAr ? 'رموز الشركاء' : 'Codes partenaires' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF]'
                  : 'bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 text-[#646B82] dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'announcements' && (
        <form
          onSubmit={handlePublishAnnouncement}
          className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4 max-w-2xl"
        >
          <h2 className="font-display text-lg font-semibold">Publier une annonce officielle</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Titre (FR)"
              value={annTitleFr}
              onChange={(e) => setAnnTitleFr(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
            />
            <input
              type="text"
              placeholder="العنوان (AR)"
              value={annTitleAr}
              onChange={(e) => setAnnTitleAr(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Contenu de l'annonce (FR)..."
            value={annBodyFr}
            onChange={(e) => setAnnBodyFr(e.target.value)}
            className="w-full rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] p-3 text-sm"
          />
          <textarea
            rows={2}
            placeholder="نص الإعلان (AR)..."
            value={annBodyAr}
            onChange={(e) => setAnnBodyAr(e.target.value)}
            className="w-full rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] p-3 text-sm"
          />
          <input
            type="url"
            placeholder="Source officielle (https://...)"
            value={annSource}
            onChange={(e) => setAnnSource(e.target.value)}
            className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold"
          >
            Publier l’annonce
          </button>
        </form>
      )}

      {tab === 'notifications' && (
        <form
          onSubmit={handleSendTargetedNotif}
          className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4 max-w-2xl"
        >
          <h2 className="font-display text-lg font-semibold">Envoyer une notification ciblée</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={targetStream}
              onChange={(e) => setTargetStream(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
            >
              <option value="all">Toutes les filières</option>
              {BAC_STREAMS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fr}
                </option>
              ))}
            </select>
            <select
              value={targetCity}
              onChange={(e) => setTargetCity(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
            >
              <option value="">Toutes les villes</option>
              {MOROCCO_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Titre alerte (FR)"
              value={notifTitleFr}
              onChange={(e) => setNotifTitleFr(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
            />
            <input
              type="text"
              placeholder="عنوان التنبيه (AR)"
              value={notifTitleAr}
              onChange={(e) => setNotifTitleAr(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
            />
          </div>
          <textarea
            rows={2}
            required
            placeholder="Message (FR)"
            value={notifMsgFr}
            onChange={(e) => setNotifMsgFr(e.target.value)}
            className="w-full rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] p-3 text-sm"
          />
          <textarea
            rows={2}
            placeholder="الرسالة (AR)"
            value={notifMsgAr}
            onChange={(e) => setNotifMsgAr(e.target.value)}
            className="w-full rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] p-3 text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold"
          >
            Diffuser l’alerte
          </button>
        </form>
      )}

      {tab === 'schools' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveSchool}
            className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-semibold">Ajouter / mettre à jour une école</h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="ID (ex: ensa-new)"
                value={schoolId}
                onChange={(e) => setSchoolId(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Sigle (ex: INPT)"
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Nom complet (FR)"
              value={nameFr}
              onChange={(e) => setNameFr(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
            />
            <input
              type="text"
              placeholder="الاسم الكامل (AR)"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={schoolType}
                onChange={(e) => setSchoolType(e.target.value as SchoolType)}
                className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
              >
                <option value="public">Public</option>
                <option value="semi_public">Semi-public</option>
                <option value="private">Privé</option>
                <option value="military">Militaire</option>
              </select>
              <select
                value={schoolDomain}
                onChange={(e) => setSchoolDomain(e.target.value as SchoolDomain)}
                className="min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
              >
                {(Object.keys(DOMAIN_LABELS) as SchoolDomain[]).map((d) => (
                  <option key={d} value={d}>
                    {DOMAIN_LABELS[d].fr}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Source officielle"
              value={officialSource}
              onChange={(e) => setOfficialSource(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3 text-xs"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white text-sm font-semibold"
            >
              Enregistrer l’école
            </button>
          </form>

          <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5">
            <h2 className="font-display text-lg font-semibold mb-3">
              Catalogue actif ({schools.length} écoles)
            </h2>
            <div className="max-h-80 overflow-y-auto divide-y divide-[#0D163D]/8 dark:divide-white/8 text-xs">
              {schools.map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{s.shortName}</p>
                    <p className="text-[#646B82]">{s.nameFr}</p>
                  </div>
                  <span className="text-[#040FD9] dark:text-[#7A86FF] tabular-nums">{s.lastUpdated}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'coaching' && (
        <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-3">
          <h2 className="font-display text-lg font-semibold">Demandes d’accompagnement TILMID</h2>
          {requests.length === 0 ? (
            <p className="text-xs text-[#646B82]">Aucune demande reçue pour le moment.</p>
          ) : (
            <div className="divide-y divide-[#0D163D]/8 dark:divide-white/8">
              {requests.map((r) => (
                <div key={r.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-sm">
                      {r.studentName} · <span className="text-[#040FD9] dark:text-[#7A86FF] uppercase">{r.planId}</span>
                    </p>
                    <p className="text-[#646B82]">
                      WhatsApp : {r.whatsapp} {r.partnerCode ? `· Code : ${r.partnerCode}` : ''}
                    </p>
                    {r.message && <p className="mt-1">{r.message}</p>}
                  </div>
                  <select
                    value={r.status}
                    onChange={(e) =>
                      handleUpdateRequestStatus(r, e.target.value as CoachingRequest['status'])
                    }
                    className="min-h-[38px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD] dark:bg-[#090E23] px-3 font-medium"
                  >
                    <option value="pending">En attente</option>
                    <option value="contacted">Contacté</option>
                    <option value="active">Actif (Accompagné TILMID)</option>
                    <option value="cancelled">Annulé</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'partners' && (
        <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-5 space-y-4">
          <h2 className="font-display text-lg font-semibold">Élèves par code partenaire</h2>
          {Object.entries(partnerGroups).map(([code, list]) => (
            <div key={code} className="p-4 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23]">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm text-[#040FD9] dark:text-[#7A86FF]">{code}</span>
                <span className="text-xs font-bold tabular-nums">{list.length} élève(s)</span>
              </div>
              <div className="text-xs text-[#646B82] space-y-1">
                {list.map((st) => (
                  <p key={st.uid}>
                    {st.firstName} {st.lastName} · {st.city} · {st.bacStream}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
