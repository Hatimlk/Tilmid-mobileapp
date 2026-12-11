import React, { useEffect, useState, useCallback } from 'react';
import {
  Home,
  GraduationCap,
  Calendar,
  FolderCheck,
  LayoutGrid,
  Bell,
  Compass,
  Calculator,
  Sparkles,
  BookOpen,
  Award,
  Settings,
  Shield,
  Globe,
  Moon,
  Sun,
  WifiOff,
  Users,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  ADMIN_EMAIL,
  auth,
  db,
  deleteUser,
  handleFirestoreError,
  OperationType,
  signOut,
  storage,
  testConnection,
} from './lib/firebase';
import { PAST_PAPERS, QCM_BANK, SEED_ANNOUNCEMENTS, SEED_SCHOOLS } from './data/extraData';
import { UI_STRINGS } from './data/i18n';
import {
  Announcement,
  ApplicationRecord,
  DocumentType,
  Language,
  NotificationPrefs,
  OfflineSyncMeta,
  ParentLink,
  PastPaperItem,
  QcmQuestion,
  School,
  TargetedNotification,
  TilmidPack,
  UserProfile,
  VaultDocument,
  CoachingRequest,
} from './types/tilmid';
import {
  loadOfflineAnnouncements,
  loadOfflineSchools,
} from './lib/tilmidHelpers';
import { loadOfflineSnapshot, saveOfflineSnapshot } from './lib/offlineDb';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingWizard } from './components/OnboardingWizard';
import { HomeDashboard } from './components/HomeDashboard';
import { SchoolDirectory } from './components/SchoolDirectory';
import { SchoolDetailModal } from './components/SchoolDetailModal';
import { ContestCalendar } from './components/ContestCalendar';
import { NotificationsCenter } from './components/NotificationsCenter';
import { ApplicationsTracker } from './components/ApplicationsTracker';
import { OrientationTest } from './components/OrientationTest';
import { ThresholdSimulator } from './components/ThresholdSimulator';
import { TilmidAiChat } from './components/TilmidAiChat';
import { ConcoursPrep } from './components/ConcoursPrep';
import { ScholarshipsView } from './components/ScholarshipsView';
import { TilmidCoaching } from './components/TilmidCoaching';
import { ProfileSettings } from './components/ProfileSettings';
import { AdminDashboard } from './components/AdminDashboard';
import { TilmidLogo } from './components/TilmidLogo';

type AppTab =
  | 'home'
  | 'schools'
  | 'calendar'
  | 'apps'
  | 'more'
  | 'alerts'
  | 'orientation'
  | 'simulator'
  | 'ai'
  | 'prep'
  | 'scholarships'
  | 'coaching'
  | 'profile'
  | 'admin';

function TilmidAppContent() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('tilmid_lang');
    return saved === 'ar' ? 'ar' : 'fr';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('tilmid_dark') === 'true';
  });
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [guestMode, setGuestMode] = useState(false);
  const [preferredRole, setPreferredRole] = useState<'student' | 'parent'>('student');

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [schools, setSchools] = useState<School[]>(() => loadOfflineSchools(SEED_SCHOOLS));
  const [announcements, setAnnouncements] = useState<Announcement[]>(() =>
    loadOfflineAnnouncements(SEED_ANNOUNCEMENTS)
  );
  const [pastPapers, setPastPapers] = useState<PastPaperItem[]>(PAST_PAPERS);
  const [qcmBank, setQcmBank] = useState<QcmQuestion[]>(QCM_BANK);
  const [offlineMeta, setOfflineMeta] = useState<OfflineSyncMeta | null>(null);
  const [targetedNotifications, setTargetedNotifications] = useState<TargetedNotification[]>([]);

  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [parentLink, setParentLink] = useState<ParentLink | null>(null);
  const [myCoachingRequests, setMyCoachingRequests] = useState<CoachingRequest[]>([]);

  // Parent Read-Only linked student data
  const [linkedStudentProfile, setLinkedStudentProfile] = useState<UserProfile | null>(null);
  const [linkedStudentApps, setLinkedStudentApps] = useState<ApplicationRecord[]>([]);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);

  const isAr = language === 'ar';
  const t = UI_STRINGS[language];
  const isAdminUser = Boolean(user?.email === ADMIN_EMAIL && user?.emailVerified);

  // Sync HTML dir, lang, and dark class
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    localStorage.setItem('tilmid_lang', language);
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('tilmid_dark', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Hydrate full offline data from IndexedDB on startup
  useEffect(() => {
    let active = true;
    loadOfflineSnapshot({
      schools: SEED_SCHOOLS,
      announcements: SEED_ANNOUNCEMENTS,
      pastPapers: PAST_PAPERS,
      qcmBank: QCM_BANK,
    }).then(async (snap) => {
      if (!active) return;
      setSchools(snap.schools);
      setAnnouncements(snap.announcements);
      setPastPapers(snap.pastPapers);
      setQcmBank(snap.qcmBank);
      if (snap.meta) {
        setOfflineMeta(snap.meta);
      } else {
        const seededMeta = await saveOfflineSnapshot({
          schools: snap.schools,
          announcements: snap.announcements,
          pastPapers: snap.pastPapers,
          qcmBank: snap.qcmBank,
        });
        if (active) setOfflineMeta(seededMeta);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Startup connection check & public catalog fetch
  const refreshPublicData = useCallback(async () => {
    try {
      const [schoolsSnap, annSnap] = await Promise.all([
        getDocs(query(collection(db, 'schools'), limit(40))),
        getDocs(query(collection(db, 'announcements'), limit(20))),
      ]);

      let nextSchools = schools;
      if (!schoolsSnap.empty) {
        const remoteSchools = schoolsSnap.docs.map((d) => d.data() as Partial<School>);
        const merged = [...SEED_SCHOOLS];
        for (const rs of remoteSchools) {
          const idx = merged.findIndex((s) => s.id === rs.id);
          if (idx >= 0) {
            merged[idx] = { ...merged[idx], ...rs };
          } else if (rs.id && rs.shortName && rs.nameFr) {
            merged.push({
              ...SEED_SCHOOLS[0],
              ...(rs as School),
              cities: rs.cities || ['Rabat'],
              acceptedStreams: rs.acceptedStreams || ['pc', 'sma'],
              thresholdsByStream: rs.thresholdsByStream || [],
              examStructure: rs.examStructure || [],
              requiredDocsFr: rs.requiredDocsFr || ['CIN', 'Bac'],
              requiredDocsAr: rs.requiredDocsAr || ['البطاقة الوطنية'],
              careersFr: rs.careersFr || [],
              careersAr: rs.careersAr || [],
              milestones: rs.milestones || [],
            });
          }
        }
        nextSchools = merged;
        setSchools(merged);
      }

      let nextAnns = announcements;
      if (!annSnap.empty) {
        const remoteAnns = annSnap.docs.map((d) => d.data() as Announcement);
        const mergedAnns = [...remoteAnns, ...SEED_ANNOUNCEMENTS];
        nextAnns = mergedAnns;
        setAnnouncements(mergedAnns);
      }

      const nextMeta = await saveOfflineSnapshot({
        schools: nextSchools,
        announcements: nextAnns,
        pastPapers,
        qcmBank,
      });
      setOfflineMeta(nextMeta);
    } catch {
      // Rely on local IndexedDB offline snapshot cleanly
    }
  }, [schools, announcements, pastPapers, qcmBank]);

  useEffect(() => {
    testConnection().then((ok) => {
      if (ok) refreshPublicData();
    });
    // Run initial remote sync once on startup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setApplications([]);
        setDocuments([]);
        setParentLink(null);
        setLinkedStudentProfile(null);
        setLinkedStudentApps([]);
        setAuthReady(true);
        return;
      }

      setProfileLoading(true);
      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
          if (data.language) setLanguage(data.language);
        } else {
          setProfile(null);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
      } finally {
        setProfileLoading(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Live user subcollections & parent links when signed in and onboarded
  useEffect(() => {
    if (!authReady || !user || !profile) return;
    const uid = user.uid;

    const unsubApps = onSnapshot(
      query(collection(db, 'users', uid, 'applications'), limit(50)),
      (snap) => {
        setApplications(snap.docs.map((d) => d.data() as ApplicationRecord));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/applications`)
    );

    const unsubDocs = onSnapshot(
      query(collection(db, 'users', uid, 'documents'), limit(30)),
      (snap) => {
        setDocuments(snap.docs.map((d) => d.data() as VaultDocument));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/documents`)
    );

    // Fetch parentLink, coaching requests, and targeted notifications once
    getDoc(doc(db, 'parentLinks', uid))
      .then((s) => {
        if (s.exists()) setParentLink(s.data() as ParentLink);
      })
      .catch(() => {});

    getDocs(query(collection(db, 'coachingRequests'), where('userId', '==', uid), limit(20)))
      .then((snap) => setMyCoachingRequests(snap.docs.map((d) => d.data() as CoachingRequest)))
      .catch(() => {});

    getDocs(query(collection(db, 'targetedNotifications'), limit(15)))
      .then((snap) =>
        setTargetedNotifications(snap.docs.map((d) => d.data() as TargetedNotification))
      )
      .catch(() => {});

    // If user is a Parent, check parentLinks where parentEmail == user.email
    if (profile.role === 'parent' && user.email) {
      getDocs(
        query(collection(db, 'parentLinks'), where('parentEmail', '==', user.email), limit(5))
      )
        .then(async (snap) => {
          if (!snap.empty) {
            const link = snap.docs[0].data() as ParentLink;
            const studentDoc = await getDoc(doc(db, 'users', link.studentUid));
            if (studentDoc.exists()) {
              setLinkedStudentProfile(studentDoc.data() as UserProfile);
            }
            const appsSnap = await getDocs(
              query(collection(db, 'users', link.studentUid, 'applications'), limit(50))
            );
            setLinkedStudentApps(appsSnap.docs.map((d) => d.data() as ApplicationRecord));
          }
        })
        .catch(() => {});
    }

    return () => {
      unsubApps();
      unsubDocs();
    };
  }, [authReady, user, profile?.uid, profile?.role]);

  // Handlers
  const handleCompleteOnboarding = async (
    newProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...newProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProfile(newProfile as UserProfile);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleSaveProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !profile) return;
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      setProfile({ ...profile, ...updates });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleToggleFollow = async (schoolId: string) => {
    if (!user || !profile) {
      setGuestMode(false);
      return;
    }
    const current = profile.followedSchoolIds ?? [];
    const next = current.includes(schoolId)
      ? current.filter((id) => id !== schoolId)
      : [...current, schoolId].slice(0, 40);
    await handleSaveProfile({ followedSchoolIds: next });
  };

  const handleAddApplication = async (school: School) => {
    if (!user) {
      setGuestMode(false);
      return;
    }
    if (applications.some((a) => a.schoolId === school.id)) return;
    const appId = `app-${school.id}-${Date.now()}`;
    const path = `users/${user.uid}/applications/${appId}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'applications', appId), {
        id: appId,
        userId: user.uid,
        schoolId: school.id,
        schoolName: `${school.shortName} — ${isAr ? school.nameAr : school.nameFr}`.slice(0, 160),
        status: 'to_prepare',
        dossierNumber: '',
        notes: '',
        checkedDocs: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setActiveTab('apps');
      setSelectedSchool(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleUpdateApplication = async (
    appId: string,
    updates: Partial<ApplicationRecord>
  ) => {
    if (!user) return;
    const path = `users/${user.uid}/applications/${appId}`;
    try {
      await updateDoc(doc(db, 'users', user.uid, 'applications', appId), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleDeleteApplication = async (appId: string) => {
    if (!user) return;
    const path = `users/${user.uid}/applications/${appId}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'applications', appId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleUploadVaultDoc = async (docType: DocumentType, file: File) => {
    if (!user) return;
    const docId = `doc-${Date.now()}`;
    let storageUrl = '';
    try {
      const storageRef = ref(storage, `vault/${user.uid}/${docId}-${file.name}`);
      await uploadBytes(storageRef, file);
      storageUrl = await getDownloadURL(storageRef);
    } catch {
      // Fallback: save document metadata even if Storage CORS/bucket isn't provisioned yet
      storageUrl = '';
    }

    const path = `users/${user.uid}/documents/${docId}`;
    try {
      await setDoc(doc(db, 'users', user.uid, 'documents', docId), {
        id: docId,
        userId: user.uid,
        docType,
        fileName: file.name.slice(0, 180),
        storageUrl,
        fileSize: file.size,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleDeleteVaultDoc = async (docId: string) => {
    if (!user) return;
    const path = `users/${user.uid}/documents/${docId}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'documents', docId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleUpdateNotificationPrefs = async (prefs: NotificationPrefs) => {
    await handleSaveProfile({ notificationPrefs: prefs });
  };

  const handleCreateParentInvite = async (parentEmail: string) => {
    if (!user || !profile) return;
    const code = `TILMID-${user.uid.slice(0, 6).toUpperCase()}`;
    const payload = {
      studentUid: user.uid,
      studentName: `${profile.firstName} ${profile.lastName}`.slice(0, 120),
      parentEmail: parentEmail.toLowerCase(),
      inviteCode: code,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      if (parentLink) {
        await updateDoc(doc(db, 'parentLinks', user.uid), {
          studentName: payload.studentName,
          parentEmail: payload.parentEmail,
          inviteCode: code,
          active: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'parentLinks', user.uid), payload);
      }
      setParentLink(payload as ParentLink);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `parentLinks/${user.uid}`);
    }
  };

  const handleSubmitCoachingRequest = async (
    planId: TilmidPack['id'],
    studentName: string,
    whatsapp: string,
    message: string
  ) => {
    if (!user) {
      setGuestMode(false);
      return;
    }
    const reqId = `req-${Date.now()}`;
    const path = `coachingRequests/${reqId}`;
    const newReq = {
      id: reqId,
      userId: user.uid,
      studentName: studentName.trim().slice(0, 120),
      whatsapp: whatsapp.trim().slice(0, 24),
      bacStream: profile?.bacStream || 'pc',
      planId,
      partnerCode: profile?.partnerCode || '',
      message: message.trim().slice(0, 600),
      status: 'pending' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'coachingRequests', reqId), newReq);
      setMyCoachingRequests((prev) => [newReq as CoachingRequest, ...prev]);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setGuestMode(false);
    setActiveTab('home');
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid));
      await deleteUser(user);
      setGuestMode(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}`);
    }
  };

  // Loading state
  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8FD] dark:bg-[#090E23]">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <TilmidLogo size="lg" />
          </div>
          <p className="text-xs text-[#646B82] dark:text-slate-400">
            {isAr ? 'جاري تحميل TILMID...' : 'Chargement de TILMID...'}
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated gate (unless user chose guest exploration)
  if (!user && !guestMode) {
    return (
      <AuthScreen
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'fr' ? 'ar' : 'fr'))}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onGuestBrowse={() => setGuestMode(true)}
        onRolePreference={setPreferredRole}
      />
    );
  }

  // Onboarding wizard if signed in without completed profile
  if (user && !profile) {
    return (
      <OnboardingWizard
        uid={user.uid}
        email={user.email ?? undefined}
        displayName={user.displayName ?? undefined}
        initialRole={preferredRole}
        language={language}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  const desktopNavItems: { id: AppTab; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
    { id: 'home', icon: Home, label: t.tabHome },
    { id: 'schools', icon: GraduationCap, label: t.tabSchools },
    { id: 'calendar', icon: Calendar, label: t.tabCalendar },
    { id: 'apps', icon: FolderCheck, label: t.tabApps },
    { id: 'orientation', icon: Compass, label: t.orientationTest },
    { id: 'simulator', icon: Calculator, label: t.thresholdSim },
    { id: 'ai', icon: Sparkles, label: t.tilmidAi },
    { id: 'prep', icon: BookOpen, label: t.prepConcours },
    { id: 'scholarships', icon: GraduationCap, label: t.scholarships },
    { id: 'coaching', icon: Award, label: t.tilmidCoaching },
    { id: 'alerts', icon: Bell, label: t.alertsCenter },
    { id: 'profile', icon: Settings, label: t.profileSettings },
  ];

  if (isAdminUser) {
    desktopNavItems.push({ id: 'admin', icon: Shield, label: t.adminSpace });
  }

  const bottomTabs: { id: AppTab; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
    { id: 'home', icon: Home, label: t.tabHome },
    { id: 'schools', icon: GraduationCap, label: t.tabSchools },
    { id: 'calendar', icon: Calendar, label: t.tabCalendar },
    { id: 'apps', icon: FolderCheck, label: t.tabApps },
    { id: 'more', icon: LayoutGrid, label: t.tabMore },
  ];

  const activeApplications =
    profile?.role === 'parent' && linkedStudentApps.length > 0 ? linkedStudentApps : applications;

  return (
    <div className="min-h-screen bg-[#F6F8FD] dark:bg-[#090E23] text-[#0D163D] dark:text-[#F4F6FC] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-e border-[#0D163D]/10 dark:border-white/10 bg-white dark:bg-[#111936] z-30">
        <div className="p-5 border-b border-[#0D163D]/10 dark:border-white/10 flex items-center gap-3">
          <TilmidLogo size="md" />
          <span className="font-display text-xl font-bold tracking-tight text-[#040FD9] dark:text-white">
            TILMID
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {desktopNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[42px] px-3 rounded-xl text-xs font-medium flex items-center gap-3 transition-colors ${
                  active
                    ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white shadow-xs'
                    : 'text-[#646B82] dark:text-slate-300 hover:bg-[#F6F8FD] dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#0D163D]/10 dark:border-white/10 flex items-center justify-between gap-2">
          <button
            onClick={() => setLanguage((l) => (l === 'fr' ? 'ar' : 'fr'))}
            className="min-h-[40px] px-3 rounded-xl border border-[#0D163D]/12 dark:border-white/12 text-xs font-medium inline-flex items-center gap-1.5"
          >
            <Globe className="w-3.5 h-3.5 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>{isAr ? 'FR' : 'AR'}</span>
          </button>
          <button
            onClick={() => setDarkMode((d) => !d)}
            aria-label="Theme"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[#0D163D]/12 dark:border-white/12 flex items-center justify-center"
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#C9A24B]" /> : <Moon className="w-4 h-4 text-[#040FD9]" />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:ps-64 flex flex-col min-w-0">
        {/* Compact Mobile Top App Bar (54px) */}
        <header className="lg:hidden sticky top-0 z-30 h-[54px] px-4 bg-[#F6F8FD]/90 dark:bg-[#090E23]/90 backdrop-blur-md border-b border-[#0D163D]/10 dark:border-white/10 flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <TilmidLogo size="sm" />
            <span className="font-display text-lg font-bold text-[#040FD9] dark:text-white">
              TILMID
            </span>
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setLanguage((l) => (l === 'fr' ? 'ar' : 'fr'))}
              className="min-h-[44px] px-2.5 rounded-xl text-xs font-semibold text-[#040FD9] dark:text-[#7A86FF]"
            >
              {isAr ? 'FR' : 'AR'}
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              aria-label={t.alertsCenter}
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#0D163D] dark:text-[#F4F6FC]"
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Offline Banner */}
        {!isOnline && (
          <div className="bg-[#040FD9] text-white px-4 py-2 text-xs flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5 text-[#C9A24B]" />
            <span>{t.offlineBanner}</span>
          </div>
        )}

        {/* Guest banner */}
        {!user && guestMode && (
          <div className="bg-[#040FD9]/8 dark:bg-[#040FD9]/20 border-b border-[#040FD9]/20 px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
            <span>
              {isAr
                ? 'أنت تتصفح كزائر. سجل الدخول لحفظ ملفاتك واستخدام Tilmid AI.'
                : 'Mode découverte : connecte-toi pour sauvegarder tes candidatures et accéder à ton espace.'}
            </span>
            <button
              onClick={() => setGuestMode(false)}
              className="min-h-[36px] px-3 rounded-lg bg-[#040FD9] text-white font-semibold shrink-0"
            >
              {isAr ? 'تسجيل الدخول' : 'Se connecter'}
            </button>
          </div>
        )}

        {/* Parent mode notice */}
        {profile?.role === 'parent' && (
          <div className="bg-[#040FD9] text-white px-4 py-2.5 text-xs flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <Users className="w-4 h-4 text-[#C9A24B]" />
              {linkedStudentProfile
                ? `${isAr ? 'حساب ولي الأمر — متابعة ملف:' : 'Espace Parent (lecture seule) — Suivi de :'} ${linkedStudentProfile.firstName} ${linkedStudentProfile.lastName}`
                : isAr
                  ? 'حساب ولي الأمر: اطلب من ابنك دعوتك عبر بريده الإلكتروني في الإعدادات.'
                  : 'Espace Parent : demande à ton enfant d’ajouter ton adresse email dans Profil → Inviter un parent.'}
            </span>
          </div>
        )}

        {/* Viewport Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-8">
          {activeTab === 'home' && (
            <HomeDashboard
              language={language}
              profile={profile}
              schools={schools}
              announcements={announcements}
              onOpenSchool={setSelectedSchool}
              onNavigateTab={(tab) => setActiveTab(tab as AppTab)}
            />
          )}

          {activeTab === 'schools' && (
            <SchoolDirectory
              language={language}
              schools={schools}
              profile={profile}
              onSelectSchool={setSelectedSchool}
              onToggleFollow={handleToggleFollow}
            />
          )}

          {activeTab === 'calendar' && (
            <ContestCalendar
              language={language}
              schools={schools}
              profile={profile}
              onSelectSchool={setSelectedSchool}
            />
          )}

          {activeTab === 'apps' && (
            <ApplicationsTracker
              language={language}
              profile={linkedStudentProfile || profile}
              schools={schools}
              applications={activeApplications}
              documents={documents}
              readOnlyParentMode={profile?.role === 'parent' || !user}
              onUpdateApplication={handleUpdateApplication}
              onDeleteApplication={handleDeleteApplication}
              onAddApplication={handleAddApplication}
              onUploadVaultDoc={handleUploadVaultDoc}
              onDeleteVaultDoc={handleDeleteVaultDoc}
            />
          )}

          {activeTab === 'alerts' && (
            <NotificationsCenter
              language={language}
              profile={profile}
              schools={schools}
              targetedNotifications={targetedNotifications}
              onUpdatePrefs={handleUpdateNotificationPrefs}
            />
          )}

          {activeTab === 'orientation' && (
            <OrientationTest
              language={language}
              profile={profile}
              schools={schools}
              onSelectSchool={setSelectedSchool}
            />
          )}

          {activeTab === 'simulator' && (
            <ThresholdSimulator
              language={language}
              profile={profile}
              schools={schools}
              onSelectSchool={setSelectedSchool}
            />
          )}

          {activeTab === 'ai' && (
            <TilmidAiChat language={language} profile={profile} schools={schools} />
          )}

          {activeTab === 'prep' && (
            <ConcoursPrep
              language={language}
              pastPapers={pastPapers}
              qcmBank={qcmBank}
              lastSyncedAt={offlineMeta?.lastSyncedAt}
              isOnline={isOnline}
              onSyncOffline={refreshPublicData}
            />
          )}

          {activeTab === 'scholarships' && <ScholarshipsView language={language} />}

          {activeTab === 'coaching' && (
            <TilmidCoaching
              language={language}
              profile={profile}
              myRequests={myCoachingRequests}
              onSubmitRequest={handleSubmitCoachingRequest}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileSettings
              language={language}
              onToggleLanguage={() => setLanguage((l) => (l === 'fr' ? 'ar' : 'fr'))}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              profile={profile}
              schools={schools}
              parentLink={parentLink}
              offlineMeta={offlineMeta}
              isOnline={isOnline}
              onSyncOffline={refreshPublicData}
              onSaveProfile={handleSaveProfile}
              onCreateParentInvite={handleCreateParentInvite}
              onSignOut={handleSignOut}
              onDeleteAccount={handleDeleteAccount}
              onSelectSchool={setSelectedSchool}
            />
          )}

          {activeTab === 'admin' && isAdminUser && (
            <AdminDashboard
              language={language}
              schools={schools}
              onRefreshPublicData={refreshPublicData}
            />
          )}

          {/* Mobile "Outils / Plus" Hub */}
          {activeTab === 'more' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-semibold">
                {isAr ? 'أدوات تلميذ وإعداداتك' : 'Tous les outils TILMID'}
              </h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'orientation', icon: Compass, label: t.orientationTest, desc: isAr ? '20 سؤال + توصيات AI' : '20 questions + recommandations IA' },
                  { id: 'simulator', icon: Calculator, label: t.thresholdSim, desc: isAr ? 'حساب نقطة الانتقاء' : 'Calcul d’éligibilité par école' },
                  { id: 'ai', icon: Sparkles, label: t.tilmidAi, desc: isAr ? 'فرنسية، عربية، دارجة' : 'Assistant FR / AR / Darija' },
                  { id: 'prep', icon: BookOpen, label: t.prepConcours, desc: isAr ? 'مواضيع سابقة و QCM' : 'Anciens sujets & QCM chronométrés' },
                  { id: 'scholarships', icon: GraduationCap, label: t.scholarships, desc: isAr ? 'منحتي، الأحياء الجامعية، الخارج' : 'Minhaty, cités, études à l’étranger' },
                  { id: 'coaching', icon: Award, label: t.tilmidCoaching, desc: t.experienceBadge },
                  { id: 'alerts', icon: Bell, label: t.alertsCenter, desc: isAr ? 'تخصيص التنبيهات' : 'Alertes J-7, J-3, J-1 & WhatsApp' },
                  { id: 'profile', icon: Settings, label: t.profileSettings, desc: isAr ? 'النقط، اللغة، دعوة ولي الأمر' : 'Profil, notes, langue, espace parent' },
                  ...(isAdminUser
                    ? [{ id: 'admin', icon: Shield, label: t.adminSpace, desc: 'Gestion écoles, annonces & partenaires' }]
                    : []),
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => setActiveTab(tool.id as AppTab)}
                      className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 flex items-center gap-3.5 text-start hover:border-[#040FD9] dark:hover:border-[#7A86FF] transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#040FD9]/8 dark:bg-[#040FD9]/25 flex items-center justify-center text-[#040FD9] dark:text-[#7A86FF] shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{tool.label}</p>
                        <p className="text-xs text-[#646B82] dark:text-slate-400 truncate">
                          {tool.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (60px) */}
      <nav
        aria-label="Navigation principale"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#111936]/95 backdrop-blur-md border-t border-[#0D163D]/10 dark:border-white/10 pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px] items-center">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const isMoreGroup =
              tab.id === 'more' &&
              ['more', 'orientation', 'simulator', 'ai', 'prep', 'scholarships', 'coaching', 'alerts', 'profile', 'admin'].includes(
                activeTab
              );
            const active = activeTab === tab.id || isMoreGroup;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-[#040FD9] dark:text-[#7A86FF] font-semibold'
                    : 'text-[#646B82] dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] tracking-tight whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* School Detail Modal */}
      <SchoolDetailModal
        school={selectedSchool}
        onClose={() => setSelectedSchool(null)}
        language={language}
        isFollowed={Boolean(selectedSchool && profile?.followedSchoolIds?.includes(selectedSchool.id))}
        isApplied={Boolean(selectedSchool && applications.some((a) => a.schoolId === selectedSchool.id))}
        isOnline={isOnline}
        onToggleFollow={handleToggleFollow}
        onAddApplication={handleAddApplication}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TilmidAppContent />
    </ErrorBoundary>
  );
}
