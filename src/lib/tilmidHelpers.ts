import { Announcement, ContestMilestone, School, UserProfile } from '../types/tilmid';

const SCHOOLS_CACHE_KEY = 'tilmid_offline_schools_v1';
const ANNOUNCEMENTS_CACHE_KEY = 'tilmid_offline_announcements_v1';

export function sanitizeExternalUrl(url: string | undefined): string {
  if (!url) return '#';
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}

export function cacheSchoolsOffline(schools: School[]): void {
  try {
    localStorage.setItem(SCHOOLS_CACHE_KEY, JSON.stringify(schools));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadOfflineSchools(fallback: School[]): School[] {
  try {
    const raw = localStorage.getItem(SCHOOLS_CACHE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function cacheAnnouncementsOffline(items: Announcement[]): void {
  try {
    localStorage.setItem(ANNOUNCEMENTS_CACHE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadOfflineAnnouncements(fallback: Announcement[]): Announcement[] {
  try {
    const raw = localStorage.getItem(ANNOUNCEMENTS_CACHE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function computeSchoolThresholdScore(
  school: School,
  regionalGrade: number,
  nationalGrade: number,
  generalGrade: number
): number {
  switch (school.thresholdFormula) {
    case '75_nat_25_reg':
      return Number((nationalGrade * 0.75 + regionalGrade * 0.25).toFixed(2));
    case 'nat_only':
      return Number(nationalGrade.toFixed(2));
    case 'general_moyenne':
    default:
      return Number(generalGrade.toFixed(2));
  }
}

export type EligibilityVerdict = 'probable' | 'borderline' | 'difficult' | 'ineligible_stream' | 'unknown';

export function evaluateEligibility(
  school: School,
  bacStream: UserProfile['bacStream'],
  regionalGrade: number,
  nationalGrade: number,
  generalGrade: number
): { verdict: EligibilityVerdict; studentScore: number; referenceThreshold: number | null } {
  if (!school.acceptedStreams.includes(bacStream)) {
    return { verdict: 'ineligible_stream', studentScore: 0, referenceThreshold: null };
  }

  const studentScore = computeSchoolThresholdScore(school, regionalGrade, nationalGrade, generalGrade);
  const entry =
    school.thresholdsByStream.find((t) => t.stream === bacStream) ||
    school.thresholdsByStream[0];

  if (!entry) {
    return { verdict: 'unknown', studentScore, referenceThreshold: null };
  }

  const ref = entry.threshold2025Example;
  if (studentScore >= ref + 0.5) {
    return { verdict: 'probable', studentScore, referenceThreshold: ref };
  }
  if (studentScore >= ref - 0.75) {
    return { verdict: 'borderline', studentScore, referenceThreshold: ref };
  }
  return { verdict: 'difficult', studentScore, referenceThreshold: ref };
}

export function computeProfileCompatibility(school: School, profile: UserProfile | null): number {
  if (!profile) return 70;
  let score = 35;

  if (!school.acceptedStreams.includes(profile.bacStream)) {
    return 18;
  }
  score += 25;

  if (profile.interests.includes(school.domain)) {
    score += 20;
  }

  if (profile.preferredCities.some((c) => school.cities.includes(c))) {
    score += 10;
  }

  if (profile.budgetType === 'public_only' && school.feesNumericMax > 0) {
    score -= 22;
  } else if (profile.budgetType === 'public_only' && school.feesNumericMax === 0) {
    score += 5;
  }

  const reg = profile.regionalGrade ?? 14;
  const nat = profile.nationalGradeEstimate ?? 14;
  const gen = profile.generalGradeEstimate ?? Number((nat * 0.5 + reg * 0.25 + 15 * 0.25).toFixed(2));
  const evalResult = evaluateEligibility(school, profile.bacStream, reg, nat, gen);

  if (evalResult.verdict === 'probable') score += 10;
  else if (evalResult.verdict === 'borderline') score += 4;
  else if (evalResult.verdict === 'difficult') score -= 12;

  return Math.max(15, Math.min(99, score));
}

export function getGoogleCalendarUrl(school: School, milestone: ContestMilestone): string {
  const dateCompact = milestone.date.replace(/-/g, '');
  const title = encodeURIComponent(`[TILMID] ${school.shortName} — ${milestone.labelFr}`);
  const details = encodeURIComponent(
    `${school.nameFr}\nSource officielle à vérifier : ${school.officialSource}`
  );
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateCompact}/${dateCompact}&details=${details}`;
}

export function downloadIcsFile(school: School, milestone: ContestMilestone): void {
  const dateCompact = milestone.date.replace(/-/g, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TILMID//Orientation Maroc//FR',
    'BEGIN:VEVENT',
    `UID:${school.id}-${milestone.type}-${dateCompact}@tilmid.ma`,
    `DTSTAMP:${dateCompact}T080000Z`,
    `DTSTART;VALUE=DATE:${dateCompact}`,
    `SUMMARY:[TILMID] ${school.shortName} - ${milestone.labelFr}`,
    `DESCRIPTION:${school.nameFr} - Vérifier sur ${school.officialSource}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `TILMID-${school.shortName}-${milestone.type}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}
