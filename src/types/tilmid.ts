export type Language = 'fr' | 'ar';

export type BacYear = '1ere_bac' | '2eme_bac' | 'bachelier';

export type BacStreamId =
  | 'sma'
  | 'smb'
  | 'pc'
  | 'svt'
  | 'agro'
  | 'ste'
  | 'stm'
  | 'eco'
  | 'gc'
  | 'lettres'
  | 'sh'
  | 'bac_pro'
  | 'bac_inter';

export type SchoolType = 'public' | 'semi_public' | 'private' | 'military';

export type AccessMode = 'dossier' | 'concours_ecrit' | 'preselection_ecrit' | 'preselection_ecrit_oral' | 'entretien';

export type SchoolDomain =
  | 'medecine'
  | 'ingenierie'
  | 'commerce'
  | 'architecture'
  | 'informatique'
  | 'paramedical'
  | 'militaire'
  | 'agronomie'
  | 'enseignement'
  | 'technologie';

export type BudgetType = 'public_only' | 'public_and_semi' | 'private_possible';

export type TilmidPlanId = 'free' | 'informations' | 'economie' | 'sciences' | 'excellence';

export type ApplicationStatus =
  | 'to_prepare'
  | 'submitted'
  | 'preselected'
  | 'written_done'
  | 'oral'
  | 'admitted'
  | 'waitlist'
  | 'rejected';

export type DocumentType =
  | 'cin'
  | 'releve_notes'
  | 'attestation_bac'
  | 'photo'
  | 'acte_naissance'
  | 'autre';

export interface NotificationPrefs {
  push: boolean;
  whatsapp: boolean;
  email: boolean;
  j7: boolean;
  j3: boolean;
  j1: boolean;
  results: boolean;
}

export interface UserProfile {
  uid: string;
  role: 'student' | 'parent';
  firstName: string;
  lastName: string;
  email?: string;
  city: string;
  whatsapp: string;
  bacYear: BacYear;
  bacStream: BacStreamId;
  regionalGrade?: number;
  nationalGradeEstimate?: number;
  generalGradeEstimate?: number;
  interests: SchoolDomain[];
  preferredCities: string[];
  budgetType: BudgetType;
  partnerCode?: string;
  tilmidPlan: TilmidPlanId;
  isTilmidAccompanied: boolean;
  followedSchoolIds: string[];
  language: Language;
  privacyAccepted: boolean;
  onboardingCompleted: boolean;
  linkedStudentUid?: string;
  notificationPrefs?: NotificationPrefs;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ThresholdEntry {
  stream: BacStreamId;
  threshold2025Example: number;
  threshold2024Example: number;
}

export interface ExamSubject {
  subjectFr: string;
  subjectAr: string;
  duration: string;
  coefficient: number;
}

export interface ContestMilestone {
  type: 'ouverture' | 'cloture' | 'preselection' | 'ecrit' | 'oral' | 'resultats';
  date: string; // YYYY-MM-DD (example)
  labelFr: string;
  labelAr: string;
}

export interface School {
  id: string;
  shortName: string;
  nameFr: string;
  nameAr: string;
  type: SchoolType;
  domain: SchoolDomain;
  cities: string[];
  acceptedStreams: BacStreamId[];
  accessMode: AccessMode;
  durationYears: number;
  feesFr: string;
  feesAr: string;
  feesNumericMax: number; // MAD / year, 0 = public free
  platform: string;
  applyUrl: string;
  officialSource: string;
  lastUpdated: string;
  isExampleData: boolean;
  descriptionFr: string;
  descriptionAr: string;
  thresholdFormula: '75_nat_25_reg' | 'general_moyenne' | 'nat_only' | 'special_concours';
  thresholdsByStream: ThresholdEntry[];
  examStructure: ExamSubject[];
  requiredDocsFr: string[];
  requiredDocsAr: string[];
  careersFr: string[];
  careersAr: string[];
  milestones: ContestMilestone[];
}

export interface Announcement {
  id: string;
  titleFr: string;
  titleAr: string;
  bodyFr: string;
  bodyAr: string;
  category: 'ouverture' | 'resultats' | 'seuil' | 'info';
  schoolId?: string;
  officialSource: string;
  publishedAt: string;
  isExample?: boolean;
}

export interface ApplicationRecord {
  id: string;
  userId: string;
  schoolId: string;
  schoolName: string;
  status: ApplicationStatus;
  dossierNumber?: string;
  notes?: string;
  advisorNote?: string;
  checkedDocs: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VaultDocument {
  id: string;
  userId: string;
  docType: DocumentType;
  fileName: string;
  storageUrl?: string;
  fileSize?: number;
  createdAt?: unknown;
}

export interface CoachingRequest {
  id: string;
  userId: string;
  studentName: string;
  whatsapp: string;
  bacStream?: string;
  planId: Exclude<TilmidPlanId, 'free'>;
  partnerCode?: string;
  message?: string;
  status: 'pending' | 'contacted' | 'active' | 'cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TargetedNotification {
  id: string;
  titleFr: string;
  titleAr: string;
  messageFr: string;
  messageAr: string;
  targetStream?: string;
  targetCity?: string;
  targetSchoolId?: string;
  createdAt?: unknown;
}

export interface OrientationQuestion {
  id: string;
  questionFr: string;
  questionAr: string;
  options: {
    value: string;
    labelFr: string;
    labelAr: string;
    domainWeights: Partial<Record<SchoolDomain, number>>;
  }[];
}

export interface QcmQuestion {
  id: string;
  category: 'medecine' | 'ingenierie' | 'commerce' | 'architecture';
  questionFr: string;
  questionAr: string;
  optionsFr: string[];
  optionsAr: string[];
  correctIndex: number;
  explanationFr: string;
  explanationAr: string;
}

export interface PastPaperItem {
  id: string;
  concours: string;
  titleFr: string;
  titleAr: string;
  year: string;
  subjects: string;
  summaryContent: string;
  summaryContentAr?: string;
}

export interface OfflineSyncMeta {
  id: string;
  lastSyncedAt: string;
  schoolsCount: number;
  announcementsCount: number;
  pastPapersCount: number;
  qcmCount: number;
  storageEngine: 'indexeddb' | 'localstorage';
}

export interface ScholarshipItem {
  id: string;
  category: 'minhaty' | 'logement' | 'excellence' | 'etranger';
  titleFr: string;
  titleAr: string;
  summaryFr: string;
  summaryAr: string;
  eligibilityFr: string[];
  eligibilityAr: string[];
  officialUrl: string;
  amountOrBenefitFr: string;
  amountOrBenefitAr: string;
}

export interface TilmidPack {
  id: Exclude<TilmidPlanId, 'free'>;
  nameFr: string;
  nameAr: string;
  taglineFr: string;
  taglineAr: string;
  priceMad: string;
  targetStreamsFr: string;
  targetStreamsAr: string;
  featuresFr: string[];
  featuresAr: string[];
  recommended?: boolean;
}

export interface ParentLink {
  studentUid: string;
  studentName: string;
  parentEmail: string;
  inviteCode: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}


